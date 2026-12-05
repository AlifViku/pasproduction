<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PengaturanSistem extends Model
{
    protected $table = 'pengaturan_sistem';

    protected $fillable = [
        'fonnte_token',
        'admin_whatsapp_phone',
        'status_perangkat_wa',
        'gemini_api_key',
        'gemini_model',
    ];

    protected $hidden = ['fonnte_token', 'gemini_api_key'];

    protected function casts(): array
    {
        return [
            'fonnte_token' => 'encrypted',
            'gemini_api_key' => 'encrypted',
        ];
    }

    public static function aktif(): self
    {
        return static::query()->firstOrCreate([]);
    }
}
