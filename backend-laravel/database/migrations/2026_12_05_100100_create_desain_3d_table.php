<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('desain_3d', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pelanggan_id')->constrained('users')->cascadeOnDelete();
            $table->string('warna_dasar', 9);
            $table->enum('tipe_lengan', ['short', 'long'])->default('short');
            // Kolom file menyimpan path relatif di disk "public", bukan base64.
            $table->string('file_logo')->nullable();
            $table->string('pola_depan')->nullable();
            $table->string('pola_belakang')->nullable();
            $table->string('desain_penuh_depan')->nullable();
            $table->string('desain_penuh_belakang')->nullable();
            $table->json('posisi_decal')->nullable();
            $table->float('rotasi_decal')->nullable();
            $table->float('skala_logo')->nullable();
            $table->string('teks_kustom')->nullable();
            $table->string('warna_teks', 9)->nullable();
            // Sisa state editor (skala, rotasi, flip per layer, posisi teks) supaya desain bisa dibuka ulang persis.
            $table->json('konfigurasi')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('desain_3d');
    }
};
