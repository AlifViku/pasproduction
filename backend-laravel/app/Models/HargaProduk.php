<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HargaProduk extends Model
{
    protected $table = 'harga_produk';

    protected $fillable = [
        'produk_id',
        'jenis_bahan',
        'jenis_sablon',
        'min_kuantitas',
        'maks_kuantitas',
        'harga_satuan',
    ];

    protected function casts(): array
    {
        return [
            'min_kuantitas' => 'integer',
            'maks_kuantitas' => 'integer',
            'harga_satuan' => 'decimal:2',
        ];
    }

    public function produk(): BelongsTo
    {
        return $this->belongsTo(Produk::class);
    }

    public function scopeUntukKuantitas(Builder $query, int $kuantitas): Builder
    {
        return $query->where('min_kuantitas', '<=', $kuantitas)
            ->where(fn (Builder $q) => $q->whereNull('maks_kuantitas')->orWhere('maks_kuantitas', '>=', $kuantitas));
    }
}
