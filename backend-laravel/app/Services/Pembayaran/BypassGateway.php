<?php

namespace App\Services\Pembayaran;

use App\Models\Pembayaran;
use Illuminate\Support\Str;

// Dipakai selama Solosmartpay belum diintegrasikan: setiap transaksi langsung dianggap lunas.
class BypassGateway implements PaymentGateway
{
    public function nama(): string
    {
        return 'bypass';
    }

    public function buatTransaksi(Pembayaran $pembayaran): HasilPembayaran
    {
        return new HasilPembayaran(lunas: true, referensi: 'BYPASS-'.Str::upper(Str::random(10)));
    }
}
