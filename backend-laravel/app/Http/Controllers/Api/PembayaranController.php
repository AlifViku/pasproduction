<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PembayaranResource;
use App\Models\Pembayaran;
use App\Models\PengaturanSistem;
use App\Models\Pesanan;
use App\Services\PembayaranService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PembayaranController extends Controller
{
    public function __construct(private PembayaranService $service) {}

    public function bayar(Request $request, Pesanan $pesanan): JsonResponse
    {
        $this->pastikanPemilik($request, $pesanan);
        $data = $request->validate([
            'skema' => ['required', 'in:dp,lunas,pelunasan'],
            'kanal' => ['nullable', 'in:qris,va_bca,va_mandiri,ewallet'],
        ]);

        $pembayaran = $this->service->bayarLewatGateway($pesanan, $data['skema'], $data['kanal'] ?? null);

        return (new PembayaranResource($pembayaran))->response()->setStatusCode(201);
    }

    public function unggahBukti(Request $request, Pesanan $pesanan): JsonResponse
    {
        $this->pastikanPemilik($request, $pesanan);
        $request->validate(['bukti_transfer' => ['required', 'file', 'mimes:png,jpg,jpeg,webp,pdf', 'max:5120']], [], ['bukti_transfer' => 'bukti transfer']);

        $pembayaran = $this->service->unggahBuktiPelunasan($pesanan, $request->file('bukti_transfer'));

        return (new PembayaranResource($pembayaran))->response()->setStatusCode(201);
    }

    public function infoRekening(): JsonResponse
    {
        return response()->json(['info_rekening' => PengaturanSistem::aktif()->info_rekening]);
    }

    // Bukti transfer disimpan di disk privat; hanya pemilik pesanan dan admin yang boleh melihat.
    public function bukti(Request $request, Pembayaran $pembayaran): StreamedResponse
    {
        abort_unless($request->user()->isAdmin() || $pembayaran->pelanggan_id === $request->user()->id, 404);
        abort_unless($pembayaran->bukti_transfer && Storage::disk('local')->exists($pembayaran->bukti_transfer), 404, 'Bukti transfer tidak ditemukan.');

        return Storage::disk('local')->response($pembayaran->bukti_transfer);
    }

    private function pastikanPemilik(Request $request, Pesanan $pesanan): void
    {
        abort_unless($pesanan->pelanggan_id === $request->user()->id, 404, 'Pesanan tidak ditemukan.');
    }
}
