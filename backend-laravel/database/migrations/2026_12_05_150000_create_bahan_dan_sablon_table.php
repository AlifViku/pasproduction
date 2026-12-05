<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

// Daftar bahan dan jenis sablon yang dikelola admin. Harga tetap menyimpan namanya (teks),
// jadi pesanan lama tidak terpengaruh kalau daftar ini berubah.
return new class extends Migration
{
    public function up(): void
    {
        foreach (['bahan', 'sablon'] as $tabel) {
            Schema::create($tabel, function (Blueprint $table) {
                $table->id();
                $table->string('nama', 100)->unique();
                $table->timestamps();
            });
        }

        // Isi awal dari bahan dan sablon yang sudah dipakai di daftar harga.
        $sekarang = now();
        foreach (['bahan' => 'jenis_bahan', 'sablon' => 'jenis_sablon'] as $tabel => $kolom) {
            $nama = DB::table('harga_produk')->distinct()->orderBy($kolom)->pluck($kolom);
            DB::table($tabel)->insert($nama->map(fn ($n) => ['nama' => $n, 'created_at' => $sekarang, 'updated_at' => $sekarang])->all());
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('sablon');
        Schema::dropIfExists('bahan');
    }
};
