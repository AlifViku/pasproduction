<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pembayaran', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pesanan_id')->constrained('pesanan')->cascadeOnDelete();
            $table->foreignId('pelanggan_id')->constrained('users')->cascadeOnDelete();
            $table->enum('skema_pembayaran', ['dp', 'pelunasan', 'lunas']);
            $table->string('kanal_pembayaran')->nullable();
            // "bypass" selama Solosmartpay belum diintegrasikan.
            $table->string('payment_gateway')->default('bypass');
            $table->string('referensi_gateway')->nullable();
            $table->decimal('nominal_bayar', 14, 2);
            $table->decimal('sisa_tagihan', 14, 2)->default(0);
            $table->string('status_pembayaran')->default('Menunggu Pembayaran');
            $table->string('bukti_transfer')->nullable();
            $table->text('catatan_verifikasi')->nullable();
            $table->timestamp('tanggal_bayar')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pembayaran');
    }
};
