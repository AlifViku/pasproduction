<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Satu baris saja; token disimpan terenkripsi lewat cast di model.
        Schema::create('pengaturan_sistem', function (Blueprint $table) {
            $table->id();
            $table->text('fonnte_token')->nullable();
            $table->string('admin_whatsapp_phone', 20)->nullable();
            $table->enum('status_perangkat_wa', ['connected', 'disconnected'])->default('disconnected');
            $table->text('gemini_api_key')->nullable();
            $table->string('gemini_model')->nullable();
            $table->json('preferensi_notifikasi')->nullable();
            // Ditampilkan ke pelanggan untuk transfer pelunasan manual; kosong berarti opsi transfer manual disembunyikan.
            $table->text('info_rekening')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengaturan_sistem');
    }
};
