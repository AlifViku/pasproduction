<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\PembayaranResource;
use App\Models\Pembayaran;
use App\Services\PembayaranService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class PembayaranController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate(['status' => ['nullable', Rule::in(Pembayaran::STATUS)]]);

        $pembayaran = Pembayaran::with('pesanan', 'pelanggan')
            ->when($request->query('status'), fn ($q, $s) => $q->where('status_pembayaran', $s))
            ->when($request->query('dari'), fn ($q, $d) => $q->whereDate('created_at', '>=', $d))
            ->when($request->query('sampai'), fn ($q, $d) => $q->whereDate('created_at', '<=', $d))
            ->when($request->query('cari'), fn ($q, $cari) => $q->where(fn ($q) => $q
                ->whereHas('pesanan', fn ($q) => $q->where('kode_pesanan', 'like', "%{$cari}%"))
                ->orWhereHas('pelanggan', fn ($q) => $q->where('nama', 'like', "%{$cari}%"))))
            ->latest()
            ->paginate($request->integer('per_halaman', 20));

        return PembayaranResource::collection($pembayaran);
    }

    public function verifikasi(Request $request, Pembayaran $pembayaran, PembayaranService $service): PembayaranResource
    {
        $data = $request->validate([
            'status' => ['required', 'in:Lunas,Ditolak'],
            'catatan' => ['required_if:status,Ditolak', 'nullable', 'string', 'max:500'],
        ], ['catatan.required_if' => 'Tulis alasan penolakan supaya pelanggan tahu apa yang harus diperbaiki.']);

        return new PembayaranResource($service->verifikasi($pembayaran, $data['status'], $data['catatan'] ?? null)->load('pesanan', 'pelanggan'));
    }
}
