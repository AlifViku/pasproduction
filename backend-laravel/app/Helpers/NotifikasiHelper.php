<?php

namespace App\Helpers;

use App\Models\Pembayaran;
use App\Models\PengaturanSistem;
use App\Models\Pesanan;
use App\Services\FonnteService;

/**
 * Template pesan WhatsApp untuk setiap kejadian pesanan. Pengiriman dan pencatatan log ada di FonnteService.
 */
class NotifikasiHelper
{
    private const PESAN_STATUS = [
        'Pembayaran Diterima' => 'Pembayaran sudah kami terima. Pesanan masuk antrean produksi.',
        'Desain Direview' => 'Desain kakak sedang dicek tim kami supaya posisi dan resolusi cetaknya pas.',
        'Pemotongan Kain' => 'Kain sedang dipotong sesuai ukuran pesanan.',
        'Sablon/Bordir' => 'Desain sedang disablon ke kain.',
        'Penjahitan' => 'Potongan kain sedang dijahit.',
        'Quality Control' => 'Kaos sedang dicek jahitan dan sablonnya satu per satu.',
        'Siap Dikirim' => 'Kaos sudah dipacking dan siap dikirim atau diambil di workshop.',
        'Selesai' => 'Pesanan selesai. Terima kasih sudah pesan di PAS Production.',
        'Dibatalkan' => 'Pesanan ini dibatalkan. Balas pesan ini kalau ada yang mau ditanyakan.',
    ];

    public function __construct(private FonnteService $fonnte) {}

    public function pesananBaru(Pesanan $pesanan): void
    {
        $pesanan->loadMissing('pelanggan', 'produk', 'detail');
        $pengaturan = PengaturanSistem::aktif();

        if ($pengaturan->notifikasiAktif('pelanggan_pesanan_baru')) {
            $rincian = $pesanan->detail->map(fn ($d) => '- '.($d->tipe_ukuran === 'custom' ? 'Ukuran custom' : 'Ukuran '.$d->ukuran).': '.$d->kuantitas.' pcs')->implode("\n");

            $this->kePelanggan($pesanan, implode("\n", [
                "Halo Kak {$pesanan->pelanggan->nama},",
                '',
                "Pesanan {$pesanan->kode_pesanan} sudah kami terima.",
                '',
                "Produk: {$pesanan->produk->nama_produk}",
                "Bahan: {$pesanan->jenis_bahan}",
                "Sablon: {$pesanan->jenis_sablon}",
                $rincian,
                "Total: {$this->rupiah($pesanan->total_harga)}",
                '',
                'Bayar DP 50% atau lunas lewat menu Riwayat Pesanan di website supaya pesanan masuk antrean produksi.',
                'Ada revisi desain? Balas pesan ini.',
            ]));
        }

        if ($pengaturan->notifikasiAktif('admin_pesanan_baru')) {
            $this->keAdmin($pesanan, implode("\n", [
                "Pesanan baru: {$pesanan->kode_pesanan}",
                "Pelanggan: {$pesanan->pelanggan->nama} (wa.me/".FonnteService::formatNomor($pesanan->nomor_whatsapp).')',
                "Produk: {$pesanan->produk->nama_produk}, {$pesanan->total_kuantitas} pcs",
                "Bahan/sablon: {$pesanan->jenis_bahan} / {$pesanan->jenis_sablon}",
                "Total: {$this->rupiah($pesanan->total_harga)}",
                'Catatan: '.($pesanan->catatan ?: '-'),
            ]));
        }
    }

    public function pembayaranDiterima(Pembayaran $pembayaran): void
    {
        $pesanan = $pembayaran->pesanan->loadMissing('pelanggan');

        if (! PengaturanSistem::aktif()->notifikasiAktif('pelanggan_pembayaran')) {
            return;
        }

        $sisa = $pesanan->total_harga - $pesanan->totalDibayar();
        $baris = [
            "Halo Kak {$pesanan->pelanggan->nama},",
            '',
            "Pembayaran {$this->rupiah($pembayaran->nominal_bayar)} untuk pesanan {$pesanan->kode_pesanan} sudah kami terima.",
        ];
        $baris[] = $sisa > 0
            ? "Sisa tagihan {$this->rupiah($sisa)} dilunasi setelah kaos selesai diproduksi."
            : 'Pesanan sudah lunas.';

        $this->kePelanggan($pesanan, implode("\n", $baris));
    }

    public function buktiPelunasanMasuk(Pembayaran $pembayaran): void
    {
        $pesanan = $pembayaran->pesanan->loadMissing('pelanggan');

        if (! PengaturanSistem::aktif()->notifikasiAktif('admin_bukti_pelunasan')) {
            return;
        }

        $this->keAdmin($pesanan, implode("\n", [
            "Bukti pelunasan masuk untuk {$pesanan->kode_pesanan}",
            "Pelanggan: {$pesanan->pelanggan->nama}",
            "Nominal: {$this->rupiah($pembayaran->nominal_bayar)}",
            'Cek di menu Verifikasi Pembayaran.',
        ]));
    }

    public function hasilVerifikasi(Pembayaran $pembayaran): void
    {
        $pesanan = $pembayaran->pesanan->loadMissing('pelanggan');

        if (! PengaturanSistem::aktif()->notifikasiAktif('pelanggan_pembayaran')) {
            return;
        }

        $baris = ["Halo Kak {$pesanan->pelanggan->nama},", ''];
        $baris[] = $pembayaran->status_pembayaran === 'Lunas'
            ? "Bukti pelunasan untuk pesanan {$pesanan->kode_pesanan} sudah kami cek dan diterima. Pesanan sudah lunas."
            : "Bukti pelunasan untuk pesanan {$pesanan->kode_pesanan} belum bisa kami terima. Silakan unggah ulang lewat menu Riwayat Pesanan.";

        if ($pembayaran->catatan_verifikasi) {
            $baris[] = '';
            $baris[] = "Catatan admin: {$pembayaran->catatan_verifikasi}";
        }

        $this->kePelanggan($pesanan, implode("\n", $baris));
    }

    public function kirimUpdateStatus(Pesanan $pesanan): void
    {
        $pesanan->loadMissing('pelanggan');

        if (! PengaturanSistem::aktif()->notifikasiAktif('pelanggan_status')) {
            return;
        }

        $isi = self::PESAN_STATUS[$pesanan->status_pesanan] ?? "Status pesanan sekarang: {$pesanan->status_pesanan}.";

        $this->kePelanggan($pesanan, "Halo Kak {$pesanan->pelanggan->nama},\n\nUpdate pesanan {$pesanan->kode_pesanan}: {$isi}");
    }

    public function kirimPengingatPelunasan(Pesanan $pesanan): void
    {
        $pesanan->loadMissing('pelanggan');
        $sisa = $pesanan->total_harga - $pesanan->totalDibayar();

        $this->kePelanggan($pesanan, implode("\n", [
            "Halo Kak {$pesanan->pelanggan->nama},",
            '',
            "Pesanan {$pesanan->kode_pesanan} sudah masuk tahap akhir. Sisa tagihan {$this->rupiah($sisa)} bisa dilunasi lewat menu Riwayat Pesanan, lalu unggah bukti transfernya.",
            'Setelah lunas, pesanan langsung kami kirim.',
        ]));
    }

    private function kePelanggan(Pesanan $pesanan, string $pesan): void
    {
        $this->fonnte->kirim($pesanan->nomor_whatsapp, $pesan, $pesanan->id, $pesanan->pelanggan_id);
    }

    private function keAdmin(Pesanan $pesanan, string $pesan): void
    {
        $nomor = PengaturanSistem::aktif()->admin_whatsapp_phone;

        if ($nomor) {
            $this->fonnte->kirim($nomor, $pesan, $pesanan->id);
        }
    }

    private function rupiah($angka): string
    {
        return 'Rp'.number_format((float) $angka, 0, ',', '.');
    }
}
