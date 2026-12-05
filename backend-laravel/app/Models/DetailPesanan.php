<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class DetailPesanan extends Model
{
    protected $table = 'detail_pesanan';

    public const UKURAN = ['S', 'M', 'L', 'XL', 'XXL'];

    protected $fillable = [
        'pesanan_id',
        'tipe_ukuran',
        'ukuran',
        'panjang_badan',
        'lebar_dada',
        'panjang_lengan',
        'lebar_bahu',
        'kuantitas',
        'subtotal',
    ];

    protected function casts(): array
    {
        return ['subtotal' => 'decimal:2'];
    }

    public function pesanan(): BelongsTo
    {
        return $this->belongsTo(Pesanan::class);
    }
}
