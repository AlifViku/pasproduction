<?php

namespace App\Services\Pembayaran;

use App\Models\Pembayaran;

// Kontrak gateway pembayaran. Solosmartpay nanti cukup mengimplementasikan interface ini dan didaftarkan di config/services.php.
interface PaymentGateway
{
    public function nama(): string;

    public function buatTransaksi(Pembayaran $pembayaran): HasilPembayaran;
}
