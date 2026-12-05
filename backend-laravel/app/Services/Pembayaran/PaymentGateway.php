<?php

namespace App\Services\Pembayaran;

use App\Models\Pembayaran;

// Kontrak gateway pembayaran. Driver dipilih lewat PAYMENT_GATEWAY (bypass atau solosmartpay).
interface PaymentGateway
{
    public function nama(): string;

    public function buatTransaksi(Pembayaran $pembayaran): HasilPembayaran;

    // Tanya ulang status ke gateway, untuk berjaga kalau webhook belum sampai.
    public function cekStatus(Pembayaran $pembayaran): HasilPembayaran;

    public function batalkan(Pembayaran $pembayaran): void;

    // Metode aktif per grup: ['va' => [['kode' => 'BR', 'nama' => 'BRI'], ...], 'ewallet' => [...], 'retail' => [...]].
    public function daftarMetode(): array;
}
