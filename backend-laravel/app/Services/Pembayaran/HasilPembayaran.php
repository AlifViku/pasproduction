<?php

namespace App\Services\Pembayaran;

final class HasilPembayaran
{
    public function __construct(
        public readonly bool $lunas,
        public readonly string $referensi,
        public readonly ?string $urlBayar = null,
    ) {}
}
