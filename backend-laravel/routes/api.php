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
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->middleware('throttle:10,1')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('lupa-password', [ResetPasswordController::class, 'kirimLink']);
    Route::post('reset-password', [ResetPasswordController::class, 'reset']);
});

Route::get('katalog', [KatalogController::class, 'index']);

Route::middleware(['auth:sanctum', 'aktif'])->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me', [AuthController::class, 'me']);

    Route::put('profil', [ProfilController::class, 'update']);
    Route::put('profil/password', [ProfilController::class, 'gantiPassword']);

    Route::get('pembayaran/{pembayaran}/bukti', [PembayaranController::class, 'bukti']);
    Route::post('ai/gemini', [AiController::class, 'gemini'])->middleware('throttle:20,1');

    Route::middleware('role:customer')->group(function () {
        Route::get('desain', [DesainController::class, 'index']);
        Route::post('desain', [DesainController::class, 'store']);
        Route::get('desain/{desain}', [DesainController::class, 'show']);
        Route::post('desain/{desain}', [DesainController::class, 'update']);

        Route::get('pesanan', [PesananController::class, 'index']);
        Route::post('pesanan', [PesananController::class, 'store']);
        Route::get('pesanan/{pesanan}', [PesananController::class, 'show']);
        Route::post('pesanan/{pesanan}/batal', [PesananController::class, 'batal']);
        Route::post('pesanan/{pesanan}/bayar', [PembayaranController::class, 'bayar']);
        Route::post('pesanan/{pesanan}/bukti-pelunasan', [PembayaranController::class, 'unggahBukti']);
        Route::get('info-rekening', [PembayaranController::class, 'infoRekening']);
    });

    Route::prefix('admin')->middleware('role:admin')->group(function () {
        Route::get('dashboard', [Admin\DashboardController::class, 'index']);

        Route::get('pesanan', [Admin\PesananController::class, 'index']);
        Route::get('pesanan/{pesanan}', [Admin\PesananController::class, 'show']);
        Route::put('pesanan/{pesanan}/status', [Admin\PesananController::class, 'updateStatus']);
        Route::post('pesanan/{pesanan}/pengingat-pelunasan', [Admin\PesananController::class, 'pengingatPelunasan']);

        Route::get('pembayaran', [Admin\PembayaranController::class, 'index']);
        Route::put('pembayaran/{pembayaran}/verifikasi', [Admin\PembayaranController::class, 'verifikasi']);

        Route::get('pelanggan', [Admin\PelangganController::class, 'index']);
        Route::put('pelanggan/{pelanggan}/status', [Admin\PelangganController::class, 'updateStatus']);

        Route::get('produk', [Admin\ProdukController::class, 'index']);
        Route::put('produk/{produk}', [Admin\ProdukController::class, 'update']);
        Route::post('harga', [Admin\ProdukController::class, 'simpanHarga']);
        Route::put('harga/{harga}', [Admin\ProdukController::class, 'ubahHarga']);
        Route::delete('harga/{harga}', [Admin\ProdukController::class, 'hapusHarga']);

        Route::get('desain', [Admin\DesainController::class, 'index']);
        Route::get('desain/{desain}', [Admin\DesainController::class, 'show']);
        Route::post('desain/{desain}', [Admin\DesainController::class, 'update']);

        Route::get('keuangan', [Admin\KeuanganController::class, 'index']);

        Route::get('pengaturan', [Admin\PengaturanController::class, 'show']);
        Route::put('pengaturan', [Admin\PengaturanController::class, 'update']);
        Route::post('pengaturan/cek-perangkat', [Admin\PengaturanController::class, 'cekPerangkat']);
        Route::post('whatsapp/kirim', [Admin\PengaturanController::class, 'kirimWhatsapp']);
        Route::get('notifikasi', [Admin\PengaturanController::class, 'logNotifikasi']);
    });
});
