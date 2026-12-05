<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Draft: desain yang belum dipakai pesanan dan masih bisa dilanjutkan dari editor.
// Desain lama dianggap final supaya pesanan yang sudah ada tidak berubah.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('desain_3d', function (Blueprint $table) {
            $table->enum('status', ['draf', 'final'])->default('final')->after('pelanggan_id');
            $table->string('nama', 60)->nullable()->after('status');
            // Gambar kecil hasil tangkapan editor, untuk daftar draft.
            $table->string('pratinjau')->nullable()->after('desain_penuh_belakang');
            $table->index(['pelanggan_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::table('desain_3d', function (Blueprint $table) {
            $table->dropIndex(['pelanggan_id', 'status']);
            $table->dropColumn(['status', 'nama', 'pratinjau']);
        });
    }
};
