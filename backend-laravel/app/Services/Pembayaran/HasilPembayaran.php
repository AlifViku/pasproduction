<?php

namespace App\Services\Pembayaran;

// Keadaan satu transaksi menurut gateway. Tidak lunas dan tidak gagal berarti masih menunggu dibayar.
// $detail berisi data tampilan yang tidak disimpan (gambar QR, nomor VA, nominal tepat, batas waktu).
final class HasilPembayaran
{
    public function __construct(
        public readonly bool $lunas,
        public readonly string $referensi,
        public readonly ?string $urlBayar = null,
        public readonly bool $gagal = false,
        public readonly array $detail = [],
    ) {}
}
