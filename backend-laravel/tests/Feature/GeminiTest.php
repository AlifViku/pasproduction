<?php

namespace Tests\Feature;

use App\Models\PengaturanSistem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class GeminiTest extends TestCase
{
    use BantuanTes, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->siapkanKatalog();
    }

    public function test_tanpa_api_key_dapat_pesan_jelas(): void
    {
        $this->sebagai($this->pelanggan())->postJson('/api/ai/gemini', ['prompt' => 'halo'])
            ->assertUnprocessable()
            ->assertJsonPath('message', 'API key Gemini belum diatur admin.');
    }

    public function test_pindah_ke_model_berikutnya_kalau_model_pilihan_gagal_dan_key_tidak_bocor(): void
    {
        PengaturanSistem::aktif()->update(['gemini_api_key' => 'kunci-rahasia', 'gemini_model' => 'gemini-3.8-flash']);
        Http::fake([
            '*gemini-3.8-flash:generateContent' => Http::response(['error' => ['message' => 'quota exceeded', 'status' => 'RESOURCE_EXHAUSTED']], 429),
            '*gemini-3.5-flash:generateContent' => Http::response(['candidates' => [['content' => ['parts' => [['text' => '{"ok":true}']]]]]]),
        ]);

        $this->sebagai($this->pelanggan())->postJson('/api/ai/gemini', [
            'prompt' => 'ekstrak',
            'gambar' => 'data:image/png;base64,iVBORw0KGgo=',
            'json' => true,
        ])
            ->assertOk()
            ->assertJsonPath('teks', '{"ok":true}')
            ->assertJsonPath('model', 'gemini-3.5-flash');

        Http::assertSent(fn ($req) => $req->hasHeader('x-goog-api-key', 'kunci-rahasia') && ! str_contains($req->url(), 'kunci-rahasia'));
    }

    public function test_key_tidak_valid_langsung_berhenti(): void
    {
        PengaturanSistem::aktif()->update(['gemini_api_key' => 'salah']);
        Http::fake(['*generativelanguage*' => Http::response(['error' => ['message' => 'API key not valid. Please pass a valid API key.']], 400)]);

        $this->sebagai($this->pelanggan())->postJson('/api/ai/gemini', ['prompt' => 'x'])
            ->assertUnprocessable()
            ->assertJsonPath('message', 'API key Gemini tidak valid. Cek lagi di Google AI Studio.');

        Http::assertSentCount(1);
    }
}
