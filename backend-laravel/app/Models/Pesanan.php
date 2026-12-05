<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pesanan extends Model
{
    protected $table = 'pesanan';

    // Urutan ini juga urutan alur produksi di halaman Update Status admin.
    public const STATUS = [
        'Menunggu Pembayaran',
        'Pembayaran Diterima',
        'Desain Direview',
        'Pemotongan Kain',
        'Sablon/Bordir',
        'Penjahitan',
        'Quality Control',
        'Dalam Pengiriman',
        'Selesai',
        'Dibatalkan',
    ];

    public const MIN_KUANTITAS = 12;

    protected $attributes = ['status_pesanan' => 'Menunggu Pembayaran'];

    protected $fillable = [
        'kode_pesanan',
        'pelanggan_id',
        'produk_id',
        'desain_id',
        'jenis_bahan',
        'jenis_sablon',
        'total_kuantitas',
        'total_harga',
        'nomor_whatsapp',
        'catatan',
        'status_pesanan',
        'tanggal_pesanan',
        'kurir',
        'nomor_resi',
        'dikirim_pada',
    ];

    protected function casts(): array
    {
        return [
            'total_harga' => 'decimal:2',
            'tanggal_pesanan' => 'datetime',
            'dikirim_pada' => 'datetime',
        ];
    }

    public function pelanggan(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pelanggan_id');
    }

    public function produk(): BelongsTo
    {
        return $this->belongsTo(Produk::class);
    }

    public function desain(): BelongsTo
    {
        return $this->belongsTo(Desain3D::class, 'desain_id');
    }

    public function detail(): HasMany
    {
        return $this->hasMany(DetailPesanan::class);
    }

    public function pembayaran(): HasMany
    {
        return $this->hasMany(Pembayaran::class);
    }

    public function notifikasi(): HasMany
    {
        return $this->hasMany(Notifikasi::class);
    }

    public function totalDibayar(): float
    {
        return (float) $this->pembayaran()->where('status_pembayaran', 'Lunas')->sum('nominal_bayar');
    }
}
