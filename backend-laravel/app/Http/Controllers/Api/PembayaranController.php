<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PembayaranResource;
use App\Models\Pembayaran;
use App\Models\Pesanan;
use App\Services\PembayaranService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PembayaranController extends Controller
{
    public function __construct(private PembayaranService $service) {}

    // kanal: qris, va_/ew_/rt_<KODE> (bank VA, e-wallet, gerai dari /metode-bayar), atau lainnya (dipilih di halaman gateway).
    public function bayar(Request $request, Pesanan $pesanan): JsonResponse
    {
        $this->pastikanPemilik($request, $pesanan->pelanggan_id);
        $data = $request->validate([
            'skema' => ['required', 'in:dp,lunas,pelunasan'],
            'kanal' => ['nullable', 'regex:/^(qris|lainnya|(va|ew|rt)_[A-Z0-9]{1,5})$/'],
        ]);

        $pembayaran = $this->service->bayarLewatGateway($pesanan, $data['skema'], $data['kanal'] ?? 'qris');

        return $this->jawab($pembayaran)->response()->setStatusCode(201);
    }

    public function metode(): JsonResponse
    {
        $metode = $this->service->daftarMetode();

        return response()->json(['bank_va' => $metode['va'] ?? [], 'ewallet' => $metode['ewallet'] ?? [], 'gerai' => $metode['retail'] ?? []]);
    }

    public function status(Request $request, Pembayaran $pembayaran): PembayaranResource
    {
        $this->pastikanPemilik($request, $pembayaran->pelanggan_id);

        return $this->jawab($this->service->sinkronkan($pembayaran));
    }

    // "gateway": gambar QR, nomor VA, nominal tepat, dan batas waktu selama invoice masih menunggu dibayar.
    private function jawab(Pembayaran $pembayaran): PembayaranResource
    {
        return (new PembayaranResource($pembayaran))->additional(['gateway' => $this->service->detailGateway($pembayaran)]);
    }

    private function pastikanPemilik(Request $request, int $pelangganId): void
    {
        abort_unless($pelangganId === $request->user()->id, 404, 'Pesanan tidak ditemukan.');
    }
}
