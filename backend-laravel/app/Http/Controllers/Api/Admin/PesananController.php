<?php

namespace App\Http\Controllers\Api\Admin;

use App\Helpers\NotifikasiHelper;
use App\Http\Controllers\Controller;
use App\Http\Resources\PesananResource;
use App\Models\Pesanan;
use App\Services\PembayaranService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class PesananController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate([
            'status' => ['nullable', Rule::in(Pesanan::STATUS)],
            'dari' => ['nullable', 'date'],
            'sampai' => ['nullable', 'date'],
            'per_halaman' => ['nullable', 'integer', 'min:1', 'max:500'],
        ]);

        $pesanan = Pesanan::with('pelanggan', 'produk', 'detail', 'pembayaran')
            ->when($request->query('status'), fn ($q, $s) => $q->where('status_pesanan', $s))
            ->when($request->query('dari'), fn ($q, $d) => $q->whereDate('tanggal_pesanan', '>=', $d))
            ->when($request->query('sampai'), fn ($q, $d) => $q->whereDate('tanggal_pesanan', '<=', $d))
            ->when($request->query('cari'), fn ($q, $cari) => $q->where(fn ($q) => $q
                ->where('kode_pesanan', 'like', "%{$cari}%")
                ->orWhereHas('pelanggan', fn ($q) => $q->where('nama', 'like', "%{$cari}%"))))
            ->latest('tanggal_pesanan')
            ->paginate($request->integer('per_halaman', 20));

        return PesananResource::collection($pesanan);
    }

    public function show(Pesanan $pesanan): PesananResource
    {
        return new PesananResource($pesanan->load('pelanggan', 'produk', 'desain', 'detail', 'pembayaran'));
    }

    public function updateStatus(Request $request, Pesanan $pesanan, NotifikasiHelper $notifikasi, PembayaranService $pembayaran): PesananResource
    {
        $data = $request->validate(['status' => ['required', Rule::in(Pesanan::STATUS)]]);
        $baru = $data['status'];

        $belumBayar = $pesanan->totalDibayar() <= 0;
        if ($belumBayar && ! in_array($baru, ['Menunggu Pembayaran', 'Dibatalkan'], true)) {
            throw ValidationException::withMessages(['status' => 'Pesanan belum dibayar, jadi belum bisa masuk produksi.']);
        }
        if ($baru === 'Selesai' && $pembayaran->sisaTagihan($pesanan) > 0) {
            throw ValidationException::withMessages(['status' => 'Pesanan belum lunas. Kirim pengingat pelunasan dulu.']);
        }

        if ($pesanan->status_pesanan !== $baru) {
            $pesanan->update(['status_pesanan' => $baru]);
            $notifikasi->kirimUpdateStatus($pesanan);
        }

        return new PesananResource($pesanan->load('pelanggan', 'produk', 'detail', 'pembayaran'));
    }

    // Kurir dan nomor resi. WhatsApp ke pelanggan hanya dikirim saat resi baru diisi atau diganti.
    public function pengiriman(Request $request, Pesanan $pesanan, NotifikasiHelper $notifikasi): PesananResource
    {
        $data = $request->validate([
            'kurir' => ['required', 'string', 'max:50'],
            'nomor_resi' => ['required', 'string', 'max:100'],
        ], [], ['nomor_resi' => 'nomor resi']);

        if ($pesanan->totalDibayar() <= 0 || $pesanan->status_pesanan === 'Dibatalkan') {
            throw ValidationException::withMessages(['nomor_resi' => 'Resi hanya bisa diisi untuk pesanan yang sudah dibayar dan tidak dibatalkan.']);
        }

        $resiBaru = $pesanan->nomor_resi !== $data['nomor_resi'] || $pesanan->kurir !== $data['kurir'];
        $pesanan->update($data + ['dikirim_pada' => $pesanan->dikirim_pada ?? now()]);

        if ($resiBaru) {
            $notifikasi->kirimResi($pesanan);
        }

        return new PesananResource($pesanan->load('pelanggan', 'produk', 'desain', 'detail', 'pembayaran'));
    }

    public function pengingatPelunasan(Pesanan $pesanan, NotifikasiHelper $notifikasi, PembayaranService $pembayaran): JsonResponse
    {
        if ($pesanan->totalDibayar() <= 0 || $pembayaran->sisaTagihan($pesanan) <= 0) {
            throw ValidationException::withMessages(['pesanan' => 'Pesanan ini tidak punya sisa tagihan DP.']);
        }

        $notifikasi->kirimPengingatPelunasan($pesanan);
        $log = $pesanan->notifikasi()->latest('id')->first();

        return response()->json([
            'terkirim' => $log?->status_kirim === 'sent',
            'message' => $log?->status_kirim === 'sent' ? 'Pengingat terkirim ke WhatsApp pelanggan.' : 'Pengingat gagal dikirim. Cek token Fonnte di Pengaturan.',
        ]);
    }
}
