<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Notifikasi extends Model
{
    protected $table = 'notifikasi';

    protected $fillable = [
        'pesanan_id',
        'penerima_id',
        'nomor_tujuan',
        'pesan',
        'status_kirim',
        'respon_gateway',
        'tanggal_kirim',
    ];

    protected function casts(): array
    {
        return ['tanggal_kirim' => 'datetime'];
    }

    public function pesanan(): BelongsTo
    {
        return $this->belongsTo(Pesanan::class);
    }

    public function penerima(): BelongsTo
    {
        return $this->belongsTo(User::class, 'penerima_id');
    }
}
