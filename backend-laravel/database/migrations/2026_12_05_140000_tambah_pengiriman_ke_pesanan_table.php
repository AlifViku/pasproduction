<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Data pengiriman yang diisi admin setelah kaos dikirim lewat kurir.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pesanan', function (Blueprint $table) {
            $table->string('kurir', 50)->nullable()->after('status_pesanan');
            $table->string('nomor_resi', 100)->nullable()->after('kurir');
            $table->timestamp('dikirim_pada')->nullable()->after('nomor_resi');
        });
    }

    public function down(): void
    {
        Schema::table('pesanan', function (Blueprint $table) {
            $table->dropColumn(['kurir', 'nomor_resi', 'dikirim_pada']);
        });
    }
};
