<?php

namespace App\Services\Pembayaran;

use App\Models\Pembayaran;
use Illuminate\Support\Str;

// Tanpa gateway: setiap transaksi langsung dianggap lunas. Dipakai tes otomatis dan saat demo offline.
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

    public function cekStatus(Pembayaran $pembayaran): HasilPembayaran
    {
        return new HasilPembayaran(lunas: true, referensi: (string) $pembayaran->referensi_gateway);
    }

    public function batalkan(Pembayaran $pembayaran): void {}

    public function daftarMetode(): array
    {
        return ['va' => [], 'ewallet' => [], 'retail' => []];
    }
}
