<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Produk extends Model
{
    protected $table = 'produk';

    protected $fillable = ['nama_produk', 'harga_dasar', 'tipe_lengan'];

    protected function casts(): array
    {
        return ['harga_dasar' => 'decimal:2'];
    }

    public function pesanan(): HasMany
    {
        return $this->hasMany(Pesanan::class);
    }
}
