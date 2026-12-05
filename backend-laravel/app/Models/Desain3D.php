<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Desain3D extends Model
{
    protected $table = 'desain_3d';

    public const KOLOM_FILE = ['file_logo', 'pola_depan', 'pola_belakang', 'desain_penuh_depan', 'desain_penuh_belakang', 'pratinjau'];

    public const STATUS_DRAF = 'draf';

    public const STATUS_FINAL = 'final';

    protected $fillable = [
        'pelanggan_id',
        'status',
        'nama',
        'warna_dasar',
        'tipe_lengan',
        'file_logo',
        'pola_depan',
        'pola_belakang',
        'desain_penuh_depan',
        'desain_penuh_belakang',
        'pratinjau',
        'posisi_decal',
        'rotasi_decal',
        'skala_logo',
        'teks_kustom',
        'warna_teks',
        'konfigurasi',
    ];

    protected function casts(): array
    {
        return [
            'posisi_decal' => 'array',
            'konfigurasi' => 'array',
            'rotasi_decal' => 'float',
            'skala_logo' => 'float',
        ];
    }

    public function pelanggan(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pelanggan_id');
    }

    public function pesanan(): HasMany
    {
        return $this->hasMany(Pesanan::class, 'desain_id');
    }

    // Desain yang sudah dipakai pesanan dikunci supaya yang diproduksi sama dengan yang dipesan.
    public function terkunci(): bool
    {
        return $this->exists && $this->pesanan()->exists();
    }
}
