<?php

namespace App\Services;

use App\Helpers\NotifikasiHelper;
use App\Models\Pembayaran;
use App\Models\Pesanan;
use App\Services\Pembayaran\PaymentGateway;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PembayaranService
{
    public function __construct(private PaymentGateway $gateway, private NotifikasiHelper $notifikasi) {}

    public function sisaTagihan(Pesanan $pesanan): float
    {
        return max(0, (float) $pesanan->total_harga - $pesanan->totalDibayar());
    }

    // skema: dp (50%), lunas (100%), atau pelunasan (sisa setelah DP).
    public function bayarLewatGateway(Pesanan $pesanan, string $skema, ?string $kanal): Pembayaran
    {
        $sudahBayar = $pesanan->totalDibayar() > 0;
        $total = (float) $pesanan->total_harga;

        $nominal = match ($skema) {
            'dp' => round($total * 0.5),
            'lunas' => $total,
            'pelunasan' => $this->sisaTagihan($pesanan),
        };

        $boleh = match ($skema) {
            'dp', 'lunas' => $pesanan->status_pesanan === 'Menunggu Pembayaran' && ! $sudahBayar,
            'pelunasan' => $sudahBayar && $nominal > 0 && ! $this->adaYangMenunggu($pesanan),
        };

        if (! $boleh || $pesanan->status_pesanan === 'Dibatalkan') {
            throw ValidationException::withMessages(['skema' => 'Pembayaran ini tidak bisa dilakukan untuk status pesanan sekarang.']);
        }

        $pembayaran = DB::transaction(function () use ($pesanan, $skema, $kanal, $nominal, $total) {
            $pembayaran = $pesanan->pembayaran()->create([
                'pelanggan_id' => $pesanan->pelanggan_id,
                'skema_pembayaran' => $skema,
                'kanal_pembayaran' => $kanal,
                'payment_gateway' => $this->gateway->nama(),
                'nominal_bayar' => $nominal,
                'sisa_tagihan' => max(0, $total - $pesanan->totalDibayar() - $nominal),
            ]);

            $hasil = $this->gateway->buatTransaksi($pembayaran);
            $pembayaran->update([
                'referensi_gateway' => $hasil->referensi,
                'status_pembayaran' => $hasil->lunas ? 'Lunas' : 'Menunggu Pembayaran',
                'tanggal_bayar' => $hasil->lunas ? now() : null,
            ]);

            if ($hasil->lunas && $pesanan->status_pesanan === 'Menunggu Pembayaran') {
                $pesanan->update(['status_pesanan' => 'Pembayaran Diterima']);
            }

            return $pembayaran;
        });

        if ($pembayaran->status_pembayaran === 'Lunas') {
            $this->notifikasi->pembayaranDiterima($pembayaran);
        }

        return $pembayaran;
    }

    public function unggahBuktiPelunasan(Pesanan $pesanan, UploadedFile $bukti): Pembayaran
    {
        $sisa = $this->sisaTagihan($pesanan);

        if ($pesanan->totalDibayar() <= 0 || $sisa <= 0 || $this->adaYangMenunggu($pesanan)) {
            throw ValidationException::withMessages(['bukti_transfer' => 'Pesanan ini tidak sedang menunggu pelunasan.']);
        }

        $pembayaran = $pesanan->pembayaran()->create([
            'pelanggan_id' => $pesanan->pelanggan_id,
            'skema_pembayaran' => 'pelunasan',
            'kanal_pembayaran' => 'transfer_manual',
            'payment_gateway' => 'manual',
            'nominal_bayar' => $sisa,
            'sisa_tagihan' => 0,
            'status_pembayaran' => 'Menunggu Verifikasi',
            'bukti_transfer' => $bukti->store("bukti-transfer/{$pesanan->id}", 'local'),
            'tanggal_bayar' => now(),
        ]);

        $this->notifikasi->buktiPelunasanMasuk($pembayaran);

        return $pembayaran;
    }

    public function verifikasi(Pembayaran $pembayaran, string $status, ?string $catatan): Pembayaran
    {
        if ($pembayaran->status_pembayaran !== 'Menunggu Verifikasi') {
            throw ValidationException::withMessages(['status' => 'Pembayaran ini sudah diverifikasi sebelumnya.']);
        }

        $pembayaran->update(['status_pembayaran' => $status, 'catatan_verifikasi' => $catatan]);
        $this->notifikasi->hasilVerifikasi($pembayaran);

        return $pembayaran;
    }

    private function adaYangMenunggu(Pesanan $pesanan): bool
    {
        return $pesanan->pembayaran()->where('status_pembayaran', 'Menunggu Verifikasi')->exists();
    }
}
