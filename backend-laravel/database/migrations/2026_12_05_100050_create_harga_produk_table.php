<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Harga satuan bertingkat per kombinasi produk, bahan, dan sablon. Kombinasi tanpa baris di sini tidak bisa dipesan.
        Schema::create('harga_produk', function (Blueprint $table) {
            $table->id();
            $table->foreignId('produk_id')->constrained('produk')->cascadeOnDelete();
            $table->string('jenis_bahan');
            $table->string('jenis_sablon');
            $table->unsignedInteger('min_kuantitas');
            // Null berarti tidak ada batas atas.
            $table->unsignedInteger('maks_kuantitas')->nullable();
            $table->decimal('harga_satuan', 12, 2);
            $table->timestamps();

            $table->index(['produk_id', 'jenis_bahan', 'jenis_sablon']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('harga_produk');
    }
};
