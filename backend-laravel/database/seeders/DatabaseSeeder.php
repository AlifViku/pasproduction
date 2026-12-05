<?php

namespace Database\Seeders;

use App\Models\PengaturanSistem;
use App\Models\Produk;
use App\Models\User;
use Illuminate\Database\Seeder;
use RuntimeException;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');

        if (! $email || ! $password) {
            throw new RuntimeException('Isi ADMIN_EMAIL dan ADMIN_PASSWORD di .env sebelum menjalankan seeder.');
        }

        User::updateOrCreate(
            ['email' => $email],
            [
                'role' => User::ROLE_ADMIN,
                'nama' => env('ADMIN_NAMA', 'Admin PAS Production'),
                'password' => $password,
                'nomor_telepon' => env('ADMIN_WHATSAPP') ?: null,
                'status' => 'active',
            ],
        );

        Produk::updateOrCreate(
            ['nama_produk' => 'Kaos Lengan Pendek Combed 30s'],
            ['harga_dasar' => 50000, 'tipe_lengan' => 'short'],
        );
        Produk::updateOrCreate(
            ['nama_produk' => 'Kaos Lengan Panjang Combed 30s'],
            ['harga_dasar' => 60000, 'tipe_lengan' => 'long'],
        );

        PengaturanSistem::aktif();
    }
}
