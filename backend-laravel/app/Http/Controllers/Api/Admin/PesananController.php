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
        // Pembatalan hanya dari pelanggan (sebelum bayar), jadi admin tidak bisa memilih Dibatalkan
        // dan pesanan yang sudah dibatalkan tidak bisa dihidupkan lagi.
        // Pindah ke Dalam Pengiriman wajib menyertakan kurir dan nomor resi.
        $data = $request->validate([
            'status' => ['required', Rule::in(array_diff(Pesanan::STATUS, ['Dibatalkan']))],
            'kurir' => ['required_if:status,Dalam Pengiriman', 'nullable', 'string', 'max:50'],
            'nomor_resi' => ['required_if:status,Dalam Pengiriman', 'nullable', 'string', 'max:100'],
        ], [
            'kurir.required_if' => 'Pilih kurir dulu.',
            'nomor_resi.required_if' => 'Isi nomor resi dulu sebelum mengubah status ke Dalam Pengiriman.',
        ]);
        $baru = $data['status'];

        if ($pesanan->status_pesanan === 'Dibatalkan') {
            throw ValidationException::withMessages(['status' => 'Pesanan ini sudah dibatalkan pelanggan.']);
        }

        // Menunggu Pembayaran ke Pembayaran Diterima terjadi otomatis saat pelanggan membayar.
        if ($pesanan->totalDibayar() <= 0) {
            throw ValidationException::withMessages(['status' => 'Pesanan belum dibayar, jadi belum bisa masuk produksi.']);
        }

        // Status produksi hanya boleh maju (boleh melewati tahap), tidak bisa mundur ke tahap sebelumnya.
        $alur = array_values(array_diff(Pesanan::STATUS, ['Dibatalkan']));
        if ($pesanan->status_pesanan === 'Selesai') {
            throw ValidationException::withMessages(['status' => 'Pesanan ini sudah selesai.']);
        }
        if (array_search($baru, $alur, true) <= array_search($pesanan->status_pesanan, $alur, true)) {
            throw ValidationException::withMessages(['status' => "Status tidak bisa mundur atau tetap di {$pesanan->status_pesanan}."]);
        }
        // Kaos baru dikirim setelah lunas: tahap setelah Quality Control butuh sisa tagihan nol.
        if (array_search($baru, $alur, true) > array_search('Quality Control', $alur, true) && $pembayaran->sisaTagihan($pesanan) > 0) {
            throw ValidationException::withMessages(['status' => 'Pesanan belum lunas, jadi belum bisa dikirim. Kirim pengingat pelunasan dulu.']);
        }

        $sebelum = array_search($pesanan->status_pesanan, $alur, true);
        if ($baru === 'Dalam Pengiriman') {
            // Satu WhatsApp berisi kurir dan nomor resi, menggantikan kabar status biasa.
            $pesanan->update(['status_pesanan' => $baru, 'kurir' => trim($data['kurir']), 'nomor_resi' => trim($data['nomor_resi']), 'dikirim_pada' => now()]);
            $notifikasi->kirimResi($pesanan);
        } else {
            $pesanan->update(['status_pesanan' => $baru]);
            $notifikasi->kirimUpdateStatus($pesanan);
        }

        // Pelunasan ditagih mulai Quality Control: saat pesanan DP baru melewati tahap itu, pelanggan dapat pengingat.
        $qc = array_search('Quality Control', $alur, true);
        if ($sebelum < $qc && array_search($baru, $alur, true) >= $qc && $pembayaran->sisaTagihan($pesanan) > 0) {
            $notifikasi->kirimPengingatPelunasan($pesanan);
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

        // Resi diisi saat kaos dikirim: status harus sudah Dalam Pengiriman (atau Selesai, untuk koreksi).
        if (! in_array($pesanan->status_pesanan, ['Dalam Pengiriman', 'Selesai'], true)) {
            throw ValidationException::withMessages(['nomor_resi' => 'Ubah status ke Dalam Pengiriman dulu sebelum mengisi resi.']);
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
