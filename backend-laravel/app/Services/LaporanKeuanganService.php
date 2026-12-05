<?php

namespace App\Services;

use App\Models\Pembayaran;
use App\Models\Pesanan;
use Illuminate\Database\Eloquent\Builder;

// Kelas LaporanKeuangan di class diagram: tidak disimpan di tabel, dihitung dari pesanan dan pembayaran.
class LaporanKeuanganService
{
    public function ringkasan(?string $dari = null, ?string $sampai = null): array
    {
        $lunas = $this->filterTanggal(Pembayaran::where('status_pembayaran', 'Lunas'), $dari, $sampai);
        $pesananBerbayar = $this->filterTanggal(Pesanan::whereHas('pembayaran', fn ($q) => $q->where('status_pembayaran', 'Lunas')), $dari, $sampai, 'tanggal_pesanan');

        $jumlahPesanan = (clone $pesananBerbayar)->count();

        return [
            'total_pendapatan' => (float) (clone $lunas)->sum('nominal_bayar'),
            'total_transaksi_berhasil' => (clone $lunas)->count(),
            'total_menunggu_verifikasi' => Pembayaran::where('status_pembayaran', 'Menunggu Verifikasi')->count(),
            'total_piutang' => (float) $this->filterTanggal(Pesanan::query(), $dari, $sampai, 'tanggal_pesanan')
                ->whereNot('status_pesanan', 'Dibatalkan')
                ->whereHas('pembayaran', fn ($q) => $q->where('status_pembayaran', 'Lunas'))
                ->get()
                ->sum(fn (Pesanan $p) => max(0, (float) $p->total_harga - $p->totalDibayar())),
            'rata_rata_nilai_order' => $jumlahPesanan ? round((float) (clone $pesananBerbayar)->avg('total_harga'), 2) : 0.0,
            'periode' => ['dari' => $dari, 'sampai' => $sampai],
        ];
    }

    private function filterTanggal(Builder $query, ?string $dari, ?string $sampai, string $kolom = 'tanggal_bayar'): Builder
    {
        return $query
            ->when($dari, fn ($q) => $q->whereDate($kolom, '>=', $dari))
            ->when($sampai, fn ($q) => $q->whereDate($kolom, '<=', $sampai));
    }
}
