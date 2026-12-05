<?php

namespace Tests\Feature;

use App\Models\Bahan;
use App\Models\HargaProduk;
use App\Models\Sablon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminHargaTest extends TestCase
{
    use BantuanTes, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->siapkanKatalog();
        Bahan::create(['nama' => 'Cotton Bamboo']);
        Sablon::create(['nama' => 'DTF']);
        Sablon::create(['nama' => 'DTF Premium']);
    }

    private function barisHarga(array $ubah = []): array
    {
        return array_merge([
            'produk_id' => $this->pendek->id,
            'jenis_bahan' => 'Combed Kenari 30s',
            'jenis_sablon' => 'DTF',
            'min_kuantitas' => 12,
            'maks_kuantitas' => null,
            'harga_satuan' => 75000,
        ], $ubah);
    }

    public function test_admin_menambah_harga_kombinasi_baru_lalu_bisa_dipesan(): void
    {
        $this->sebagai($this->admin())->postJson('/api/admin/harga', $this->barisHarga())->assertCreated();

        $this->sebagai($this->pelanggan())->postJson('/api/pesanan', $this->dataPesanan(['jenis_sablon' => 'DTF']))
            ->assertCreated()
            ->assertJsonPath('data.total_harga', 75000 * 12);
    }

    public function test_rentang_yang_bertabrakan_ditolak(): void
    {
        $this->sebagai($this->admin())->postJson('/api/admin/harga', $this->barisHarga([
            'jenis_sablon' => 'Plastisol',
            'min_kuantitas' => 50,
            'maks_kuantitas' => 60,
        ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('min_kuantitas');
    }

    public function test_ubah_harga_tier_tanpa_bentrok_dengan_dirinya_sendiri(): void
    {
        $tier = HargaProduk::where('produk_id', $this->pendek->id)->where('min_kuantitas', 24)->first();

        $this->sebagai($this->admin())->putJson("/api/admin/harga/{$tier->id}", $this->barisHarga([
            'jenis_sablon' => 'Plastisol',
            'min_kuantitas' => 24,
            'maks_kuantitas' => 100,
            'harga_satuan' => 64000,
        ]))->assertOk()->assertJsonPath('data.harga_satuan', 64000);
    }

    public function test_hapus_semua_harga_produk_menyembunyikannya_dari_katalog(): void
    {
        $admin = $this->admin();
        foreach (HargaProduk::where('produk_id', $this->panjang->id)->pluck('id') as $id) {
            $this->sebagai($admin)->deleteJson("/api/admin/harga/{$id}")->assertOk();
        }

        $this->getJson('/api/katalog')->assertJsonCount(1, 'produk');
        $this->sebagai($admin)->getJson('/api/admin/produk')->assertJsonCount(2, 'data');
    }

    public function test_customer_tidak_bisa_ubah_harga(): void
    {
        $this->sebagai($this->pelanggan())->postJson('/api/admin/harga', $this->barisHarga())->assertForbidden();
    }

    private function kombinasi(array $ubah = []): array
    {
        return array_merge([
            'jenis_bahan' => 'Cotton Bamboo',
            'jenis_sablon' => 'DTF',
            'tier' => [
                ['min_kuantitas' => 12, 'maks_kuantitas' => 23, 'harga' => [$this->pendek->id => 90000, $this->panjang->id => 100000]],
                ['min_kuantitas' => 24, 'maks_kuantitas' => null, 'harga' => [$this->pendek->id => 85000, $this->panjang->id => null]],
            ],
        ], $ubah);
    }

    public function test_admin_menambah_kombinasi_baru_sekaligus_semua_rentang(): void
    {
        $this->sebagai($this->admin())->putJson('/api/admin/harga-kombinasi', $this->kombinasi())->assertOk();

        $baris = HargaProduk::where('jenis_bahan', 'Cotton Bamboo')->where('jenis_sablon', 'DTF')->get();
        $this->assertCount(3, $baris);
        $this->sebagai($this->pelanggan())->postJson('/api/pesanan', $this->dataPesanan(['jenis_bahan' => 'Cotton Bamboo', 'jenis_sablon' => 'DTF']))
            ->assertCreated()
            ->assertJsonPath('data.total_harga', 90000 * 12);
    }

    public function test_ubah_kombinasi_mengganti_semua_baris_lamanya(): void
    {
        $this->sebagai($this->admin())->putJson('/api/admin/harga-kombinasi', $this->kombinasi())->assertOk();

        $this->sebagai($this->admin())->putJson('/api/admin/harga-kombinasi', $this->kombinasi([
            'lama' => ['jenis_bahan' => 'Cotton Bamboo', 'jenis_sablon' => 'DTF'],
            'jenis_sablon' => 'DTF Premium',
            'tier' => [['min_kuantitas' => 12, 'maks_kuantitas' => null, 'harga' => [$this->pendek->id => 95000]]],
        ]))->assertOk();

        $this->assertSame(0, HargaProduk::where('jenis_sablon', 'DTF')->where('jenis_bahan', 'Cotton Bamboo')->count());
        $this->assertSame(1, HargaProduk::where('jenis_sablon', 'DTF Premium')->count());
    }

    public function test_kombinasi_yang_sudah_ada_atau_rentang_bertabrakan_ditolak(): void
    {
        $this->sebagai($this->admin())->putJson('/api/admin/harga-kombinasi', $this->kombinasi(['jenis_bahan' => 'Combed Kenari 30s', 'jenis_sablon' => 'Plastisol']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('jenis_sablon');

        $this->sebagai($this->admin())->putJson('/api/admin/harga-kombinasi', $this->kombinasi(['tier' => [
            ['min_kuantitas' => 12, 'maks_kuantitas' => 30, 'harga' => [$this->pendek->id => 90000]],
            ['min_kuantitas' => 24, 'maks_kuantitas' => null, 'harga' => [$this->pendek->id => 85000]],
        ]]))->assertUnprocessable()->assertJsonValidationErrors('tier');
    }

    public function test_hapus_kombinasi_menghapus_semua_rentangnya(): void
    {
        $this->sebagai($this->admin())->deleteJson('/api/admin/harga-kombinasi', ['jenis_bahan' => 'Combed Kenari 30s', 'jenis_sablon' => 'Plastisol'])->assertOk();

        $this->assertSame(0, HargaProduk::count());
        $this->sebagai($this->pelanggan())->deleteJson('/api/admin/harga-kombinasi', ['jenis_bahan' => 'x', 'jenis_sablon' => 'y'])->assertForbidden();
    }

    public function test_admin_kelola_daftar_bahan_dan_sablon(): void
    {
        $admin = $this->admin();

        $this->sebagai($admin)->getJson('/api/admin/bahan-sablon')
            ->assertOk()
            ->assertJsonPath('bahan.0.nama', 'Combed Kenari 30s');

        $id = $this->sebagai($admin)->postJson('/api/admin/bahan', ['nama' => 'Cotton Combed 24s'])->assertCreated()->json('data.id');
        $this->sebagai($admin)->postJson('/api/admin/bahan', ['nama' => 'Cotton Combed 24s'])->assertUnprocessable();
        $this->sebagai($admin)->deleteJson("/api/admin/bahan/{$id}")->assertOk();

        // Masih dipakai di harga: ditolak.
        $plastisol = Sablon::where('nama', 'Plastisol')->value('id');
        $this->sebagai($admin)->deleteJson("/api/admin/sablon/{$plastisol}")
            ->assertUnprocessable()
            ->assertJsonValidationErrors('nama');

        $this->sebagai($this->pelanggan())->postJson('/api/admin/sablon', ['nama' => 'X'])->assertForbidden();
    }

    public function test_kombinasi_hanya_boleh_memakai_bahan_dan_sablon_dari_daftar(): void
    {
        $this->sebagai($this->admin())->putJson('/api/admin/harga-kombinasi', $this->kombinasi(['jenis_bahan' => 'Bahan Karangan']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('jenis_bahan');
    }
}
