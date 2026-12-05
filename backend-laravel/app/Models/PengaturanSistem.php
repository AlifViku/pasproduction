<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PengaturanSistem extends Model
{
    protected $table = 'pengaturan_sistem';

    public const PREFERENSI_BAWAAN = [
        'pelanggan_pesanan_baru' => true,
        'admin_pesanan_baru' => true,
        'admin_bukti_pelunasan' => true,
        'pelanggan_pembayaran' => true,
        'pelanggan_status' => true,
    ];

    protected $fillable = [
        'fonnte_token',
        'admin_whatsapp_phone',
        'status_perangkat_wa',
        'gemini_api_key',
        'gemini_model',
        'preferensi_notifikasi',
        'info_rekening',
    ];

    protected $hidden = ['fonnte_token', 'gemini_api_key'];

    protected function casts(): array
    {
        return [
            'fonnte_token' => 'encrypted',
            'gemini_api_key' => 'encrypted',
            'preferensi_notifikasi' => 'array',
        ];
    }

    public static function aktif(): self
    {
        return static::query()->firstOrCreate([]);
    }

    public function notifikasiAktif(string $jenis): bool
    {
        return (bool) (($this->preferensi_notifikasi ?? []) + self::PREFERENSI_BAWAAN)[$jenis];
    }
}
