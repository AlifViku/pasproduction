<?php

namespace Tests\Feature;

use App\Models\Desain3D;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DesainTest extends TestCase
{
    use BantuanTes, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->siapkanKatalog();
        Storage::fake('public');
    }

    public function test_simpan_desain_dengan_file_dan_konfigurasi(): void
    {
        $res = $this->sebagai($this->pelanggan())->post('/api/desain', [
            'warna_dasar' => '#1a1a1a',
            'file_logo' => $this->gambar('logo.png'),
            'posisi_decal' => json_encode([0, 0.04, 0.15]),
            'konfigurasi' => json_encode(['logoFlipX' => true, 'textScale' => 1.2]),
            'teks_kustom' => 'PAS',
        ], ['Accept' => 'application/json']);

        $res->assertCreated()
            ->assertJsonPath('data.warna_dasar', '#1a1a1a')
            ->assertJsonPath('data.konfigurasi.logoFlipX', true)
            ->assertJsonPath('data.posisi_decal.2', 0.15);
        $this->assertStringContainsString('/storage/desain/', $res->json('data.file_logo'));
        Storage::disk('public')->assertExists(Desain3D::first()->file_logo);
    }

    public function test_ganti_dan_hapus_file_menghapus_file_lama(): void
    {
        $budi = $this->pelanggan();
        $id = $this->sebagai($budi)->post('/api/desain', [
            'warna_dasar' => '#ffffff',
            'file_logo' => $this->gambar('lama.png'),
            'pola_depan' => $this->gambar('pola.png'),
        ], ['Accept' => 'application/json'])->json('data.id');
        $lama = Desain3D::find($id);

        $this->sebagai($budi)->post("/api/desain/{$id}", [
            'file_logo' => $this->gambar('baru.png'),
            'hapus_pola_depan' => '1',
        ], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('data.pola_depan', null);

        Storage::disk('public')->assertMissing($lama->file_logo);
        Storage::disk('public')->assertMissing($lama->pola_depan);
        Storage::disk('public')->assertExists($lama->fresh()->file_logo);
    }

    public function test_file_svg_ditolak(): void
    {
        $this->sebagai($this->pelanggan())->post('/api/desain', [
            'warna_dasar' => '#ffffff',
            'file_logo' => \Illuminate\Http\UploadedFile::fake()->createWithContent('x.svg', '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'),
        ], ['Accept' => 'application/json'])->assertUnprocessable()->assertJsonValidationErrors('file_logo');
    }

    public function test_desain_orang_lain_404_tapi_admin_bisa_lihat(): void
    {
        $id = $this->sebagai($this->pelanggan())->postJson('/api/desain', ['warna_dasar' => '#ffffff'])->json('data.id');

        $this->sebagai($this->pelanggan())->getJson("/api/desain/{$id}")->assertNotFound();
        $this->sebagai($this->admin())->getJson("/api/admin/desain/{$id}")->assertOk();
    }

    public function test_admin_bisa_merevisi_desain_pelanggan_dan_ditandai(): void
    {
        $budi = $this->pelanggan();
        $id = $this->sebagai($budi)->post('/api/desain', [
            'warna_dasar' => '#ffffff',
            'konfigurasi' => json_encode(['textScale' => 0.2]),
        ], ['Accept' => 'application/json'])->json('data.id');

        $this->sebagai($this->admin())->post("/api/admin/desain/{$id}", [
            'warna_dasar' => '#000000',
            'konfigurasi' => json_encode(['textScale' => 0.3]),
        ], ['Accept' => 'application/json'])
            ->assertOk()
            ->assertJsonPath('data.warna_dasar', '#000000')
            ->assertJsonPath('data.konfigurasi.textScale', 0.3)
            ->assertJsonPath('data.konfigurasi.diedit_admin', true);

        $this->assertSame($budi->id, Desain3D::find($id)->pelanggan_id);
    }

    public function test_pelanggan_tidak_bisa_memakai_endpoint_revisi_admin(): void
    {
        $budi = $this->pelanggan();
        $id = $this->sebagai($budi)->post('/api/desain', ['warna_dasar' => '#ffffff'], ['Accept' => 'application/json'])->json('data.id');

        $this->sebagai($budi)->post("/api/admin/desain/{$id}", ['warna_dasar' => '#000000'], ['Accept' => 'application/json'])->assertForbidden();
    }

    public function test_draft_bisa_disimpan_dilanjutkan_dan_dihapus(): void
    {
        $budi = $this->pelanggan();
        $id = $this->sebagai($budi)->post('/api/desain', [
            'warna_dasar' => '#ffffff',
            'status' => 'draf',
            'nama' => 'Kaos angkatan',
            'pratinjau' => $this->gambar('pratinjau.png'),
        ], ['Accept' => 'application/json'])->assertCreated()->assertJsonPath('data.status', 'draf')->json('data.id');
        $this->sebagai($budi)->postJson('/api/desain', ['warna_dasar' => '#000000']);

        $this->sebagai($budi)->getJson('/api/desain?status=draf')
            ->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.nama', 'Kaos angkatan');

        $this->sebagai($budi)->post("/api/desain/{$id}", ['warna_dasar' => '#123456'], ['Accept' => 'application/json'])
            ->assertOk()->assertJsonPath('data.warna_dasar', '#123456');

        $pratinjau = Desain3D::find($id)->pratinjau;
        $this->sebagai($budi)->deleteJson("/api/desain/{$id}")->assertOk();
        $this->assertDatabaseMissing('desain_3d', ['id' => $id]);
        Storage::disk('public')->assertMissing($pratinjau);
    }

    public function test_draft_yang_dipesan_jadi_final_dan_terkunci(): void
    {
        $budi = $this->pelanggan();
        $id = $this->sebagai($budi)->postJson('/api/desain', ['warna_dasar' => '#ffffff', 'status' => 'draf'])->json('data.id');

        $this->sebagai($budi)->postJson('/api/pesanan', $this->dataPesanan(['desain_id' => $id]))->assertCreated();

        $this->assertSame(Desain3D::STATUS_FINAL, Desain3D::find($id)->status);
        $this->sebagai($budi)->postJson("/api/desain/{$id}", ['warna_dasar' => '#000000'])->assertStatus(409);
        $this->sebagai($budi)->deleteJson("/api/desain/{$id}")->assertStatus(409);
    }

    public function test_draft_orang_lain_tidak_bisa_dihapus_dan_tidak_tampil_di_admin(): void
    {
        $id = $this->sebagai($this->pelanggan())->postJson('/api/desain', ['warna_dasar' => '#ffffff', 'status' => 'draf'])->json('data.id');

        $this->sebagai($this->pelanggan())->deleteJson("/api/desain/{$id}")->assertNotFound();
        $this->sebagai($this->admin())->getJson('/api/admin/desain')->assertOk()->assertJsonCount(0, 'data');
    }
}
