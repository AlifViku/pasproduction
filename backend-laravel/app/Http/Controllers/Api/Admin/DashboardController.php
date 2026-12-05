<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\PesananResource;
use App\Models\Pembayaran;
use App\Models\Pesanan;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $perStatus = Pesanan::selectRaw('status_pesanan, count(*) as jumlah')->groupBy('status_pesanan')->pluck('jumlah', 'status_pesanan');

        return response()->json([
            'jumlah_per_status' => collect(Pesanan::STATUS)->mapWithKeys(fn ($s) => [$s => (int) ($perStatus[$s] ?? 0)]),
            'total_pesanan' => (int) $perStatus->sum(),
            'total_pelanggan' => User::where('role', User::ROLE_CUSTOMER)->count(),
            'belum_lunas' => Pesanan::with('pembayaran')->whereNot('status_pesanan', 'Dibatalkan')->get()
                ->filter(fn (Pesanan $p) => (float) $p->total_harga > $p->totalDibayar())->count(),
            'total_pendapatan' => (float) Pembayaran::where('status_pembayaran', 'Lunas')->sum('nominal_bayar'),
            'pesanan_terbaru' => PesananResource::collection(
                Pesanan::with('pelanggan', 'produk', 'pembayaran')->latest('tanggal_pesanan')->limit(5)->get()
            ),
        ]);
    }
}
