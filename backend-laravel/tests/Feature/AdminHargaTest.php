<?php

namespace Tests\Feature;

use App\Models\HargaProduk;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminHargaTest extends TestCase
{
    use BantuanTes, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->siapkanKatalog();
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
            'jenis_sablon' => 'Sablon Plastisol',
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
            'jenis_sablon' => 'Sablon Plastisol',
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
}
