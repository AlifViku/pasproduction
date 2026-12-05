<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ProfilController;
use App\Http\Controllers\Api\ResetPasswordController;
use Illuminate\Support\Facades\Route;

Route::prefix('auth')->middleware('throttle:10,1')->group(function () {
    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);
    Route::post('lupa-password', [ResetPasswordController::class, 'kirimLink']);
    Route::post('reset-password', [ResetPasswordController::class, 'reset']);
});

Route::middleware(['auth:sanctum', 'aktif'])->group(function () {
    Route::post('auth/logout', [AuthController::class, 'logout']);
    Route::get('auth/me', [AuthController::class, 'me']);

    Route::put('profil', [ProfilController::class, 'update']);
    Route::put('profil/password', [ProfilController::class, 'gantiPassword']);
});
