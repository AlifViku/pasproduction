<?php

namespace App\Services;

use App\Models\PengaturanSistem;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class GeminiService
{
    public const MODEL = [
        'gemini-3.5-flash',
        'gemini-3-flash-preview',
        'gemini-3.8-flash',
        'gemini-flash-latest',
    ];

    // Model pilihan admin dicoba duluan; kalau gagal (kuota/model tidak tersedia) lanjut ke model berikutnya.
    public function generate(string $prompt, ?string $gambarDataUrl = null, bool $json = false): array
    {
        $pengaturan = PengaturanSistem::aktif();

        if (! $pengaturan->gemini_api_key) {
            throw new RuntimeException('API key Gemini belum diatur admin.');
        }

        $parts = [['text' => $prompt]];
        if ($gambarDataUrl) {
            $parts[] = ['inline_data' => $this->pecahDataUrl($gambarDataUrl)];
        }

        $body = [
            'contents' => [['parts' => $parts]],
            'generationConfig' => ['temperature' => 0.25] + ($json ? ['response_mime_type' => 'application/json'] : []),
        ];

        $urutan = array_values(array_unique(array_filter([$pengaturan->gemini_model, ...self::MODEL])));
        $galatTerakhir = 'Gemini tidak memberi jawaban.';

        foreach ($urutan as $model) {
            try {
                $res = Http::timeout(60)
                    ->withHeaders(['x-goog-api-key' => $pengaturan->gemini_api_key])
                    ->post("https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent", $body);
            } catch (Throwable $e) {
                $galatTerakhir = 'Server Gemini tidak bisa dihubungi.';

                continue;
            }

            $pesanGalat = (string) $res->json('error.message');
            if (str_contains($pesanGalat, 'API key not valid') || $res->json('error.status') === 'PERMISSION_DENIED') {
                throw new RuntimeException('API key Gemini tidak valid. Cek lagi di Google AI Studio.');
            }

            $teks = $res->json('candidates.0.content.parts.0.text');
            if ($res->successful() && $teks) {
                return ['teks' => $teks, 'model' => $model];
            }

            $galatTerakhir = $pesanGalat ?: "Gemini ({$model}) gagal dengan status {$res->status()}.";
        }

        throw new RuntimeException($galatTerakhir);
    }

    private function pecahDataUrl(string $dataUrl): array
    {
        if (! preg_match('#^data:(image/(?:png|jpe?g|webp));base64,(.+)$#', $dataUrl, $m)) {
            throw new RuntimeException('Gambar harus berupa data URL PNG, JPG, atau WEBP.');
        }

        return ['mime_type' => $m[1], 'data' => $m[2]];
    }
}
