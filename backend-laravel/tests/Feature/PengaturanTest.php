<?php

namespace Tests\Feature;

use App\Models\PengaturanSistem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PengaturanTest extends TestCase
{
    use BantuanTes, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->siapkanKatalog();
    }

    public function test_token_tidak_pernah_dikirim_balik_dan_string_kosong_tidak_menimpa(): void
    {
        $admin = $this->admin();

        $this->sebagai($admin)->putJson('/api/admin/pengaturan', ['fonnte_token' => 'rahasia', 'gemini_api_key' => 'kunci'])
            ->assertOk()
            ->assertJsonPath('fonnte_token_terisi', true)
            ->assertJsonMissingPath('fonnte_token');

        $this->sebagai($admin)->putJson('/api/admin/pengaturan', ['fonnte_token' => '', 'admin_whatsapp_phone' => '081111111111'])->assertOk();
        $this->assertSame('rahasia', PengaturanSistem::aktif()->fonnte_token);

        $this->sebagai($admin)->putJson('/api/admin/pengaturan', ['hapus_gemini_api_key' => true])
            ->assertJsonPath('gemini_api_key_terisi', false);
    }

    public function test_preferensi_notifikasi_disimpan_sebagian(): void
    {
        $this->sebagai($this->admin())->putJson('/api/admin/pengaturan', ['preferensi_notifikasi' => ['pelanggan_status' => false, 'kunci_asing' => true]])
            ->assertJsonPath('preferensi_notifikasi.pelanggan_status', false)
            ->assertJsonPath('preferensi_notifikasi.admin_pesanan_baru', true)
            ->assertJsonMissingPath('preferensi_notifikasi.kunci_asing');
    }

    public function test_cek_perangkat_memperbarui_status(): void
    {
        $this->aktifkanFonnte();
        Http::fake(['api.fonnte.com/device' => Http::response(['status' => true, 'device_status' => 'connect', 'device' => '6289999999999', 'quota' => 900])]);

        $this->sebagai($this->admin())->postJson('/api/admin/pengaturan/cek-perangkat')
            ->assertOk()
            ->assertJsonPath('terhubung', true)
            ->assertJsonPath('kuota', 900);

        $this->assertSame('connected', PengaturanSistem::aktif()->status_perangkat_wa);
    }

    public function test_kirim_wa_manual_melaporkan_gagal_dengan_jujur(): void
    {
        $this->sebagai($this->admin())->postJson('/api/admin/whatsapp/kirim', ['nomor' => '081234567890', 'pesan' => 'Tes'])
            ->assertUnprocessable()
            ->assertJsonPath('terkirim', false);

        $this->aktifkanFonnte();
        $this->sebagai($this->admin())->postJson('/api/admin/whatsapp/kirim', ['nomor' => '081234567890', 'pesan' => 'Tes'])
            ->assertOk()
            ->assertJsonPath('terkirim', true);

        $this->sebagai($this->admin())->getJson('/api/admin/notifikasi')->assertJsonCount(2, 'data');
    }

    public function test_info_rekening_tampil_ke_pelanggan(): void
    {
        $this->sebagai($this->admin())->putJson('/api/admin/pengaturan', ['info_rekening' => 'BCA 000 a.n. Contoh']);

        $this->sebagai($this->pelanggan())->getJson('/api/info-rekening')->assertJsonPath('info_rekening', 'BCA 000 a.n. Contoh');
    }
}
