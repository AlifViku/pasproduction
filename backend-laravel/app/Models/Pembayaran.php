<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Pembayaran extends Model
{
    protected $table = 'pembayaran';

    // Gagal: invoice gateway kedaluwarsa, dibatalkan, atau gagal dibuat. Pelanggan tinggal membuat pembayaran baru.
    public const STATUS = ['Menunggu Pembayaran', 'Lunas', 'Ditolak', 'Gagal'];

    protected $attributes = [
        'status_pembayaran' => 'Menunggu Pembayaran',
        'payment_gateway' => 'bypass',
        'sisa_tagihan' => 0,
    ];

    protected $fillable = [
        'pesanan_id',
        'pelanggan_id',
        'skema_pembayaran',
        'kanal_pembayaran',
        'payment_gateway',
        'referensi_gateway',
        'url_bayar',
        'nominal_bayar',
        'sisa_tagihan',
        'status_pembayaran',
        'tanggal_bayar',
    ];

    protected function casts(): array
    {
        return [
            'nominal_bayar' => 'decimal:2',
            'sisa_tagihan' => 'decimal:2',
            'tanggal_bayar' => 'datetime',
        ];
    }

    public function pesanan(): BelongsTo
    {
        return $this->belongsTo(Pesanan::class);
    }

    public function pelanggan(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pelanggan_id');
    }
}
