<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pesanan', function (Blueprint $table) {
            $table->id();
            $table->string('kode_pesanan')->unique();
            $table->foreignId('pelanggan_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('produk_id')->constrained('produk')->restrictOnDelete();
            $table->foreignId('desain_id')->nullable()->constrained('desain_3d')->nullOnDelete();
            $table->string('jenis_bahan');
            $table->string('jenis_sablon');
            $table->unsignedInteger('total_kuantitas');
            $table->decimal('total_harga', 14, 2);
            $table->string('nomor_whatsapp', 20);
            $table->text('catatan')->nullable();
            $table->string('status_pesanan')->default('Menunggu Pembayaran');
            $table->timestamp('tanggal_pesanan')->useCurrent();
            $table->timestamps();

            $table->index('status_pesanan');
        });

        Schema::create('detail_pesanan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pesanan_id')->constrained('pesanan')->cascadeOnDelete();
            $table->enum('tipe_ukuran', ['standard', 'custom']);
            $table->string('ukuran', 5)->nullable();
            $table->decimal('panjang_badan', 5, 1)->nullable();
            $table->decimal('lebar_dada', 5, 1)->nullable();
            $table->decimal('panjang_lengan', 5, 1)->nullable();
            $table->decimal('lebar_bahu', 5, 1)->nullable();
            $table->unsignedInteger('kuantitas');
            $table->decimal('subtotal', 14, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('detail_pesanan');
        Schema::dropIfExists('pesanan');
    }
};
