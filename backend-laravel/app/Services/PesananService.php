<?php

namespace App\Services;

use App\Helpers\NotifikasiHelper;
use App\Models\Desain3D;
use App\Models\Pesanan;
use App\Models\Produk;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PesananService
{
    public function __construct(private HargaService $harga, private NotifikasiHelper $notifikasi) {}

    public function buat(User $pelanggan, array $data): Pesanan
    {
        $produk = Produk::findOrFail($data['produk_id']);
        $totalKuantitas = collect($data['items'])->sum('kuantitas');

        if ($totalKuantitas < Pesanan::MIN_KUANTITAS) {
            throw ValidationException::withMessages([
                'items' => 'Minimal pemesanan '.Pesanan::MIN_KUANTITAS." pcs. Sekarang baru {$totalKuantitas} pcs.",
            ]);
        }

        $hargaSatuan = $this->harga->hargaSatuan($produk, $data['jenis_bahan'], $data['jenis_sablon'], $totalKuantitas);

        if ($hargaSatuan === null) {
            throw ValidationException::withMessages([
                'jenis_bahan' => 'Kombinasi bahan dan sablon ini belum punya harga. Pilih kombinasi lain atau hubungi admin.',
            ]);
        }

        $pesanan = DB::transaction(function () use ($pelanggan, $produk, $data, $totalKuantitas, $hargaSatuan) {
            $pesanan = Pesanan::create([
                'kode_pesanan' => $this->kodeBaru(),
                'pelanggan_id' => $pelanggan->id,
                'produk_id' => $produk->id,
                'desain_id' => $data['desain_id'] ?? null,
                'jenis_bahan' => $data['jenis_bahan'],
                'jenis_sablon' => $data['jenis_sablon'],
                'total_kuantitas' => $totalKuantitas,
                'total_harga' => $hargaSatuan * $totalKuantitas,
                'nomor_whatsapp' => $data['nomor_whatsapp'] ?? $pelanggan->nomor_telepon,
                'catatan' => $data['catatan'] ?? null,
                'tanggal_pesanan' => now(),
            ]);

            // Draft yang dipesan otomatis jadi final dan terkunci.
            if ($pesanan->desain_id) {
                Desain3D::whereKey($pesanan->desain_id)->update(['status' => Desain3D::STATUS_FINAL]);
            }

            foreach ($data['items'] as $item) {
                $custom = $item['tipe_ukuran'] === 'custom';
                $pesanan->detail()->create([
                    'tipe_ukuran' => $item['tipe_ukuran'],
                    'ukuran' => $custom ? null : $item['ukuran'],
                    'panjang_badan' => $custom ? $item['panjang_badan'] : null,
                    'lebar_dada' => $custom ? $item['lebar_dada'] : null,
                    'panjang_lengan' => $custom ? $item['panjang_lengan'] : null,
                    'lebar_bahu' => $custom ? $item['lebar_bahu'] : null,
                    'kuantitas' => $item['kuantitas'],
                    'subtotal' => $hargaSatuan * $item['kuantitas'],
                ]);
            }

            return $pesanan;
        });

        $this->notifikasi->pesananBaru($pesanan);

        return $pesanan;
    }

    private function kodeBaru(): string
    {
        $awalan = 'PAS-'.now()->format('ymd').'-';
        $terakhir = Pesanan::where('kode_pesanan', 'like', $awalan.'%')->max('kode_pesanan');
        $urut = $terakhir ? ((int) substr($terakhir, -4)) + 1 : 1;

        return $awalan.str_pad((string) $urut, 4, '0', STR_PAD_LEFT);
    }
}
