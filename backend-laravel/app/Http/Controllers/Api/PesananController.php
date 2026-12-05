<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\PesananRequest;
use App\Http\Resources\PesananResource;
use App\Models\Pesanan;
use App\Services\PesananService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\ValidationException;

class PesananController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $pesanan = $request->user()->pesanan()
            ->with('produk', 'desain', 'detail', 'pembayaran')
            ->when($request->query('status'), fn ($q, $status) => $q->where('status_pesanan', $status))
            ->latest('tanggal_pesanan')
            ->get();

        return PesananResource::collection($pesanan);
    }

    public function store(PesananRequest $request, PesananService $service): JsonResponse
    {
        $pesanan = $service->buat($request->user(), $request->validated());

        return (new PesananResource($pesanan->load('produk', 'detail', 'pembayaran')))->response()->setStatusCode(201);
    }

    public function show(Request $request, Pesanan $pesanan): PesananResource
    {
        $this->pastikanPemilik($request, $pesanan);

        return new PesananResource($pesanan->load('produk', 'desain', 'detail', 'pembayaran'));
    }

    public function batal(Request $request, Pesanan $pesanan): PesananResource
    {
        $this->pastikanPemilik($request, $pesanan);

        if ($pesanan->status_pesanan !== 'Menunggu Pembayaran') {
            throw ValidationException::withMessages(['status' => 'Pesanan yang sudah dibayar tidak bisa dibatalkan dari sini. Hubungi admin lewat WhatsApp.']);
        }

        $pesanan->update(['status_pesanan' => 'Dibatalkan']);

        return new PesananResource($pesanan->load('produk', 'detail', 'pembayaran'));
    }

    private function pastikanPemilik(Request $request, Pesanan $pesanan): void
    {
        abort_unless($pesanan->pelanggan_id === $request->user()->id, 404, 'Pesanan tidak ditemukan.');
    }
}
