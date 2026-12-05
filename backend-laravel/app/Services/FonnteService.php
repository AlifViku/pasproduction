<?php

namespace App\Services;

use App\Models\Notifikasi;
use App\Models\PengaturanSistem;
use Illuminate\Support\Facades\Http;
use Throwable;

class FonnteService
{
    private const URL_KIRIM = 'https://api.fonnte.com/send';
    private const URL_PERANGKAT = 'https://api.fonnte.com/device';

    public static function formatNomor(?string $nomor): string
    {
        $angka = preg_replace('/[^0-9]/', '', (string) $nomor);

        return match (true) {
            $angka === '' => '',
            str_starts_with($angka, '0') => '62'.substr($angka, 1),
            str_starts_with($angka, '8') => '62'.$angka,
            default => $angka,
        };
    }

    // Kegagalan kirim tidak pernah menggagalkan proses utama; hasilnya tercatat di tabel notifikasi.
    public function kirim(string $nomor, string $pesan, ?int $pesananId = null, ?int $penerimaId = null): Notifikasi
    {
        $token = PengaturanSistem::aktif()->fonnte_token;
        $target = self::formatNomor($nomor);

        [$status, $respon] = match (true) {
            ! $token => ['failed', 'Token Fonnte belum diatur.'],
            $target === '' => ['failed', 'Nomor tujuan kosong.'],
            default => $this->panggilApi($token, $target, $pesan),
        };

        return Notifikasi::create([
            'pesanan_id' => $pesananId,
            'penerima_id' => $penerimaId,
            'nomor_tujuan' => $target ?: (string) $nomor,
            'pesan' => $pesan,
            'status_kirim' => $status,
            'respon_gateway' => $respon,
            'tanggal_kirim' => now(),
        ]);
    }

    public function cekPerangkat(): array
    {
        $pengaturan = PengaturanSistem::aktif();

        if (! $pengaturan->fonnte_token) {
            return ['terhubung' => false, 'pesan' => 'Token Fonnte belum diatur.'];
        }

        try {
            $data = Http::timeout(10)->withHeaders(['Authorization' => $pengaturan->fonnte_token])
                ->post(self::URL_PERANGKAT)->json() ?? [];
        } catch (Throwable $e) {
            return ['terhubung' => false, 'pesan' => 'Server Fonnte tidak bisa dihubungi.'];
        }

        $terhubung = ($data['device_status'] ?? null) === 'connect';
        $pengaturan->update(['status_perangkat_wa' => $terhubung ? 'connected' : 'disconnected']);

        return [
            'terhubung' => $terhubung,
            'pesan' => $data['reason'] ?? null,
            'perangkat' => $data['device'] ?? null,
            'nama' => $data['name'] ?? null,
            'paket' => $data['package'] ?? null,
            'kuota' => $data['quota'] ?? null,
            'kedaluwarsa' => $data['expired'] ?? null,
        ];
    }

    private function panggilApi(string $token, string $target, string $pesan): array
    {
        try {
            $res = Http::timeout(10)->withHeaders(['Authorization' => $token])->post(self::URL_KIRIM, [
                'target' => $target,
                'message' => $pesan,
                'countryCode' => '62',
            ]);
            $data = $res->json() ?? [];

            return [($data['status'] ?? false) ? 'sent' : 'failed', $res->body()];
        } catch (Throwable $e) {
            return ['failed', $e->getMessage()];
        }
    }
}
