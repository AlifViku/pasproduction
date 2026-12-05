<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Produk extends Model
{
    protected $table = 'produk';

    protected $fillable = ['nama_produk', 'model', 'tipe_lengan'];

    public function harga(): HasMany
    {
        return $this->hasMany(HargaProduk::class)->orderBy('jenis_bahan')->orderBy('jenis_sablon')->orderBy('min_kuantitas');
    }

    public function pesanan(): HasMany
    {
        return $this->hasMany(Pesanan::class);
    }
}
