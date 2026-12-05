<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Link halaman bayar dari payment gateway, supaya pelanggan bisa melanjutkan invoice yang belum dibayar.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pembayaran', function (Blueprint $table) {
            $table->string('url_bayar', 500)->nullable()->after('referensi_gateway');
        });
    }

    public function down(): void
    {
        Schema::table('pembayaran', function (Blueprint $table) {
            $table->dropColumn('url_bayar');
        });
    }
};
