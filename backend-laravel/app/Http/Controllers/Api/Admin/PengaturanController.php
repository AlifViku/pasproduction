<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\NotifikasiResource;
use App\Models\Notifikasi;
use App\Models\PengaturanSistem;
use App\Services\FonnteService;
use App\Services\GeminiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class PengaturanController extends Controller
{
    public function show(): JsonResponse
    {
        return response()->json($this->bentuk(PengaturanSistem::aktif()));
    }

    // Token dan API key tidak pernah dikirim balik; string kosong berarti "biarkan nilai lama".
    public function update(Request $request): JsonResponse
    {
        $data = $request->validate([
            'fonnte_token' => ['nullable', 'string', 'max:255'],
            'hapus_fonnte_token' => ['sometimes', 'boolean'],
            'admin_whatsapp_phone' => ['nullable', 'string', 'regex:'.RegisterRequest::POLA_TELEPON],
            'gemini_api_key' => ['nullable', 'string', 'max:255'],
            'hapus_gemini_api_key' => ['sometimes', 'boolean'],
            'gemini_model' => ['nullable', Rule::in(GeminiService::MODEL)],
            'info_rekening' => ['nullable', 'string', 'max:1000'],
            'preferensi_notifikasi' => ['sometimes', 'array'],
            'preferensi_notifikasi.*' => ['boolean'],
        ], ['admin_whatsapp_phone.regex' => 'Nomor WhatsApp admin harus diawali 08, 628, atau +628.']);

        $pengaturan = PengaturanSistem::aktif();
        $ubah = collect($data)->only(['admin_whatsapp_phone', 'gemini_model', 'info_rekening'])->all();

        foreach (['fonnte_token', 'gemini_api_key'] as $rahasia) {
            if (! empty($data[$rahasia])) {
                $ubah[$rahasia] = $data[$rahasia];
            } elseif ($request->boolean("hapus_{$rahasia}")) {
                $ubah[$rahasia] = null;
            }
        }
        if (array_key_exists('fonnte_token', $ubah)) {
            $ubah['status_perangkat_wa'] = 'disconnected';
        }
        if (isset($data['preferensi_notifikasi'])) {
            $ubah['preferensi_notifikasi'] = array_intersect_key($data['preferensi_notifikasi'] + ($pengaturan->preferensi_notifikasi ?? []), PengaturanSistem::PREFERENSI_BAWAAN);
        }

        $pengaturan->update($ubah);

        return response()->json($this->bentuk($pengaturan));
    }

    public function cekPerangkat(FonnteService $fonnte): JsonResponse
    {
        return response()->json($fonnte->cekPerangkat());
    }

    public function kirimWhatsapp(Request $request, FonnteService $fonnte): JsonResponse
    {
        $data = $request->validate([
            'nomor' => ['required', 'string', 'regex:'.RegisterRequest::POLA_TELEPON],
            'pesan' => ['required', 'string', 'max:2000'],
            'pesanan_id' => ['nullable', 'integer', 'exists:pesanan,id'],
        ], ['nomor.regex' => 'Nomor WhatsApp harus diawali 08, 628, atau +628.']);

        $log = $fonnte->kirim($data['nomor'], $data['pesan'], $data['pesanan_id'] ?? null);
        $terkirim = $log->status_kirim === 'sent';

        return response()->json([
            'terkirim' => $terkirim,
            'message' => $terkirim ? 'Pesan terkirim.' : 'Pesan gagal dikirim: '.$log->respon_gateway,
        ], $terkirim ? 200 : 422);
    }

    public function logNotifikasi(Request $request): AnonymousResourceCollection
    {
        return NotifikasiResource::collection(
            Notifikasi::when($request->query('pesanan_id'), fn ($q, $id) => $q->where('pesanan_id', $id))
                ->latest('tanggal_kirim')
                ->paginate($request->integer('per_halaman', 30))
        );
    }

    private function bentuk(PengaturanSistem $p): array
    {
        return [
            'admin_whatsapp_phone' => $p->admin_whatsapp_phone,
            'status_perangkat_wa' => $p->status_perangkat_wa,
            'fonnte_token_terisi' => (bool) $p->fonnte_token,
            'gemini_api_key_terisi' => (bool) $p->gemini_api_key,
            'gemini_model' => $p->gemini_model,
            'pilihan_model_gemini' => GeminiService::MODEL,
            'info_rekening' => $p->info_rekening,
            'preferensi_notifikasi' => ($p->preferensi_notifikasi ?? []) + PengaturanSistem::PREFERENSI_BAWAAN,
        ];
    }
}
