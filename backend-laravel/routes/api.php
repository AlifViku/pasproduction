<?php

use App\Http\Controllers\Api\Admin;
use App\Http\Controllers\Api\AiController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DesainController;
use App\Http\Controllers\Api\KatalogController;
use App\Http\Controllers\Api\PembayaranController;
use App\Http\Controllers\Api\PesananController;
use App\Http\Controllers\Api\ProfilController;
use App\Http\Controllers\Api\ResetPasswordController;
use App\Http\Controllers\Api\WebhookSolosmartpayController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->middleware('throttle:10,1')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('lupa-password', [ResetPasswordController::class, 'kirimLink']);
    Route::post('reset-password', [ResetPasswordController::class, 'reset']);
});

Route::get('katalog', [KatalogController::class, 'index']);

// Dipanggil server Solosmartpay, bukan oleh browser. Keamanannya dari tanda tangan HMAC, bukan token login.
Route::post('webhook/solosmartpay', WebhookSolosmartpayController::class)->middleware('throttle:120,1');

Route::middleware(['auth:sanctum', 'aktif'])->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me', [AuthController::class, 'me']);

    Route::put('profil', [ProfilController::class, 'update']);
    Route::put('profil/password', [ProfilController::class, 'gantiPassword']);

    Route::post('ai/gemini', [AiController::class, 'gemini'])->middleware('throttle:20,1');

    Route::middleware('role:customer')->group(function () {
        Route::get('desain', [DesainController::class, 'index']);
        Route::post('desain', [DesainController::class, 'store']);
        Route::get('desain/{desain}', [DesainController::class, 'show']);
        Route::post('desain/{desain}', [DesainController::class, 'update']);
        Route::delete('desain/{desain}', [DesainController::class, 'destroy']);

        Route::get('pesanan', [PesananController::class, 'index']);
        Route::post('pesanan', [PesananController::class, 'store']);
        Route::get('pesanan/{pesanan}', [PesananController::class, 'show']);
        Route::post('pesanan/{pesanan}/batal', [PesananController::class, 'batal']);
        Route::post('pesanan/{pesanan}/bayar', [PembayaranController::class, 'bayar']);
        Route::get('pembayaran/{pembayaran}', [PembayaranController::class, 'status']);
        Route::get('metode-bayar', [PembayaranController::class, 'metode']);
    });

    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('dashboard', [Admin\DashboardController::class, 'index']);

        Route::get('pesanan', [Admin\PesananController::class, 'index']);
        Route::get('pesanan/{pesanan}', [Admin\PesananController::class, 'show']);
        Route::put('pesanan/{pesanan}/status', [Admin\PesananController::class, 'updateStatus']);
        Route::post('pesanan/{pesanan}/pengingat-pelunasan', [Admin\PesananController::class, 'pengingatPelunasan']);
        Route::put('pesanan/{pesanan}/pengiriman', [Admin\PesananController::class, 'pengiriman']);

        Route::get('pembayaran', [Admin\PembayaranController::class, 'index']);

        Route::get('pelanggan', [Admin\PelangganController::class, 'index']);
        Route::put('pelanggan/{pelanggan}/status', [Admin\PelangganController::class, 'updateStatus']);

        Route::get('produk', [Admin\ProdukController::class, 'index']);
        Route::put('produk/{produk}', [Admin\ProdukController::class, 'update']);
        Route::post('harga', [Admin\ProdukController::class, 'simpanHarga']);
        Route::put('harga/{harga}', [Admin\ProdukController::class, 'ubahHarga']);
        Route::delete('harga/{harga}', [Admin\ProdukController::class, 'hapusHarga']);
        Route::put('harga-kombinasi', [Admin\KombinasiHargaController::class, 'simpan']);
        Route::delete('harga-kombinasi', [Admin\KombinasiHargaController::class, 'hapus']);
        Route::get('bahan-sablon', [Admin\BahanSablonController::class, 'index']);
        Route::post('{jenis}', [Admin\BahanSablonController::class, 'simpan'])->whereIn('jenis', ['bahan', 'sablon']);
        Route::delete('{jenis}/{id}', [Admin\BahanSablonController::class, 'hapus'])->whereIn('jenis', ['bahan', 'sablon'])->whereNumber('id');

        Route::get('desain', [Admin\DesainController::class, 'index']);
        Route::get('desain/{desain}', [Admin\DesainController::class, 'show']);

        Route::get('keuangan', [Admin\KeuanganController::class, 'index']);

        Route::get('pengaturan', [Admin\PengaturanController::class, 'show']);
        Route::put('pengaturan', [Admin\PengaturanController::class, 'update']);
        Route::post('pengaturan/cek-perangkat', [Admin\PengaturanController::class, 'cekPerangkat']);
        Route::post('whatsapp/kirim', [Admin\PengaturanController::class, 'kirimWhatsapp']);
        Route::get('notifikasi', [Admin\PengaturanController::class, 'logNotifikasi']);
    });
});
