<?php

namespace Database\Seeders;

use App\Models\PengaturanSistem;
use App\Models\Bahan;
use App\Models\Produk;
use App\Models\Sablon;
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

        // Daftar harga dari pemilik konveksi: kaos oblong, Combed Kenari 30s, sablon plastisol.
        $daftarHarga = [
            'short' => [[12, 23, 70000], [24, 100, 65000], [101, null, 60000]],
            'long' => [[12, 23, 80000], [24, 100, 75000], [101, null, 70000]],
        ];
        $namaProduk = ['short' => 'Kaos Lengan Pendek', 'long' => 'Kaos Lengan Panjang'];

        Bahan::firstOrCreate(['nama' => 'Combed Kenari 30s']);
        Sablon::firstOrCreate(['nama' => 'Plastisol']);

        foreach ($daftarHarga as $lengan => $tier) {
            $produk = Produk::updateOrCreate(
                ['tipe_lengan' => $lengan],
                ['nama_produk' => $namaProduk[$lengan], 'model' => 'Oblong'],
            );

            foreach ($tier as [$min, $maks, $harga]) {
                $produk->harga()->updateOrCreate(
                    ['jenis_bahan' => 'Combed Kenari 30s', 'jenis_sablon' => 'Plastisol', 'min_kuantitas' => $min],
                    ['maks_kuantitas' => $maks, 'harga_satuan' => $harga],
                );
            }
        }

        PengaturanSistem::aktif();
    }
}
