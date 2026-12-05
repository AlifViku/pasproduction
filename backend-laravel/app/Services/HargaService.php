<?php

namespace App\Services;

use App\Models\HargaProduk;
use App\Models\Produk;

class HargaService
{
    // Tier ditentukan dari total kuantitas satu pesanan, bukan per ukuran.
    public function hargaSatuan(Produk $produk, string $bahan, string $sablon, int $totalKuantitas): ?float
    {
        $harga = HargaProduk::query()
            ->where('produk_id', $produk->id)
            ->where('jenis_bahan', $bahan)
            ->where('jenis_sablon', $sablon)
            ->untukKuantitas($totalKuantitas)
            ->value('harga_satuan');

        return $harga === null ? null : (float) $harga;
    }

    public function rentangTumpang(HargaProduk $baru, ?int $abaikanId = null): bool
    {
        $maksBaru = $baru->maks_kuantitas ?? PHP_INT_MAX;

        return HargaProduk::query()
            ->where('produk_id', $baru->produk_id)
            ->where('jenis_bahan', $baru->jenis_bahan)
            ->where('jenis_sablon', $baru->jenis_sablon)
            ->when($abaikanId, fn ($q) => $q->whereKeyNot($abaikanId))
            ->get()
            ->contains(fn (HargaProduk $lama) => $baru->min_kuantitas <= ($lama->maks_kuantitas ?? PHP_INT_MAX)
                && $lama->min_kuantitas <= $maksBaru);
    }
}
