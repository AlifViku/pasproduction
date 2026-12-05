<?php

namespace App\Services;

use App\Helpers\NotifikasiHelper;
use App\Models\Pembayaran;
use App\Models\Pesanan;
use App\Services\Pembayaran\HasilPembayaran;
use App\Services\Pembayaran\PaymentGateway;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PembayaranService
{
    // Detail tampilan terakhir dari gateway per id pembayaran, hanya selama satu request.
    private array $detail = [];

    public function __construct(private PaymentGateway $gateway, private NotifikasiHelper $notifikasi) {}

    public function detailGateway(Pembayaran $pembayaran): ?array
    {
        return $pembayaran->status_pembayaran === 'Menunggu Pembayaran' ? ($this->detail[$pembayaran->id] ?? null) : null;
    }

    // Daftar metode jarang berubah, jadi disimpan sejam supaya modal bayar tidak menunggu gateway.
    public function daftarMetode(): array
    {
        return Cache::remember('metode-bayar-v2:'.$this->gateway->nama(), now()->addHour(), fn () => $this->gateway->daftarMetode());
    }

    public function sisaTagihan(Pesanan $pesanan): float
    {
        return max(0, (float) $pesanan->total_harga - $pesanan->totalDibayar());
    }

    // skema: dp (50%), lunas (100%), atau pelunasan (sisa setelah DP).
    // Gateway bypass langsung lunas; Solosmartpay membuat invoice yang dibayar di halaman mereka lalu dikonfirmasi webhook.
    public function bayarLewatGateway(Pesanan $pesanan, string $skema, ?string $kanal): Pembayaran
    {
        // Invoice yang masih menunggu dipakai ulang kalau pilihannya sama, supaya pelanggan tidak membayar dua kali.
        $menunggu = $this->invoiceMenunggu($pesanan);
        if ($menunggu) {
            $this->sinkronkan($menunggu);
            if ($menunggu->status_pembayaran === 'Menunggu Pembayaran') {
                if ($menunggu->skema_pembayaran === $skema && $menunggu->kanal_pembayaran === $kanal && $menunggu->url_bayar) {
                    return $menunggu;
                }
                $this->gateway->batalkan($menunggu);
                $menunggu->update(['status_pembayaran' => 'Gagal']);
            }
            $pesanan->refresh();
        }

        $sudahBayar = $pesanan->totalDibayar() > 0;
        $total = (float) $pesanan->total_harga;

        $nominal = match ($skema) {
            'dp' => round($total * 0.5),
            'lunas' => $total,
            'pelunasan' => $this->sisaTagihan($pesanan),
        };

        $boleh = match ($skema) {
            'dp', 'lunas' => $pesanan->status_pesanan === 'Menunggu Pembayaran' && ! $sudahBayar,
            'pelunasan' => $sudahBayar && $nominal > 0,
        };

        if (! $boleh || $pesanan->status_pesanan === 'Dibatalkan') {
            throw ValidationException::withMessages(['skema' => 'Pembayaran ini tidak bisa dilakukan untuk status pesanan sekarang.']);
        }

        $pembayaran = $pesanan->pembayaran()->create([
            'pelanggan_id' => $pesanan->pelanggan_id,
            'skema_pembayaran' => $skema,
            'kanal_pembayaran' => $kanal,
            'payment_gateway' => $this->gateway->nama(),
            'nominal_bayar' => $nominal,
            'sisa_tagihan' => max(0, $total - $pesanan->totalDibayar() - $nominal),
        ]);

        try {
            $hasil = $this->gateway->buatTransaksi($pembayaran);
        } catch (\Throwable $e) {
            $pembayaran->update(['status_pembayaran' => 'Gagal']);
            throw $e;
        }

        $pembayaran->update(['referensi_gateway' => $hasil->referensi, 'url_bayar' => $hasil->urlBayar]);
        $this->terapkan($pembayaran, $hasil);

        return $pembayaran->refresh();
    }

    // Dipakai halaman bayar untuk mengecek apakah invoice sudah dibayar, berjaga kalau webhook belum sampai.
    public function sinkronkan(Pembayaran $pembayaran): Pembayaran
    {
        if ($pembayaran->status_pembayaran !== 'Menunggu Pembayaran' || $pembayaran->payment_gateway !== $this->gateway->nama() || ! $pembayaran->referensi_gateway) {
            return $pembayaran;
        }

        $this->terapkan($pembayaran, $this->gateway->cekStatus($pembayaran));

        return $pembayaran->refresh();
    }

    // Satu-satunya tempat status pembayaran berubah karena gateway (respons langsung, cek status, atau webhook).
    public function terapkan(Pembayaran $pembayaran, HasilPembayaran $hasil): void
    {
        $this->detail[$pembayaran->id] = $hasil->detail;

        if ($hasil->urlBayar && $hasil->urlBayar !== $pembayaran->url_bayar && ! $hasil->lunas) {
            $pembayaran->update(['url_bayar' => $hasil->urlBayar]);
        }

        if ($hasil->gagal && $pembayaran->status_pembayaran === 'Menunggu Pembayaran') {
            $pembayaran->update(['status_pembayaran' => 'Gagal', 'url_bayar' => null]);

            return;
        }

        if (! $hasil->lunas) {
            return;
        }

        $baruLunas = DB::transaction(function () use ($pembayaran) {
            $terkunci = Pembayaran::lockForUpdate()->find($pembayaran->id);
            if ($terkunci->status_pembayaran === 'Lunas') {
                return false;
            }

            $terkunci->update(['status_pembayaran' => 'Lunas', 'tanggal_bayar' => now(), 'url_bayar' => null]);
            $pesanan = $terkunci->pesanan;
            if ($pesanan->status_pesanan === 'Menunggu Pembayaran') {
                $pesanan->update(['status_pesanan' => 'Pembayaran Diterima']);
            }

            return true;
        });

        if ($baruLunas) {
            $this->notifikasi->pembayaranDiterima($pembayaran->refresh());
        }
    }

    private function invoiceMenunggu(Pesanan $pesanan): ?Pembayaran
    {
        return $pesanan->pembayaran()->where('status_pembayaran', 'Menunggu Pembayaran')->latest()->first();
    }
}
