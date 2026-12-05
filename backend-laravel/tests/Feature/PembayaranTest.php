<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PembayaranTest extends TestCase
{
    use BantuanTes, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->siapkanKatalog();
    }

    public function test_dp_lewat_bypass_langsung_lunas_dan_pesanan_masuk_antrean(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'qris'])
            ->assertCreated()
            ->assertJsonPath('data.nominal_bayar', 420000)
            ->assertJsonPath('data.sisa_tagihan', 420000)
            ->assertJsonPath('data.status_pembayaran', 'Lunas')
            ->assertJsonPath('data.payment_gateway', 'bypass');

        $this->sebagai($budi)->getJson("/api/pesanan/{$pesanan->id}")
            ->assertJsonPath('data.status_pesanan', 'Pembayaran Diterima')
            ->assertJsonPath('data.total_dibayar', 420000)
            ->assertJsonPath('data.sisa_tagihan', 420000);
    }

    public function test_tidak_bisa_bayar_dp_dua_kali(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp'])->assertCreated();
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp'])->assertUnprocessable();
    }

    public function test_pelunasan_lewat_gateway_menutup_sisa(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp']);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'pelunasan'])
            ->assertCreated()
            ->assertJsonPath('data.nominal_bayar', 420000)
            ->assertJsonPath('data.sisa_tagihan', 0);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'pelunasan'])->assertUnprocessable();
    }

    public function test_transfer_manual_sudah_tidak_ada(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp']);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bukti-pelunasan")->assertNotFound();
        $this->sebagai($budi)->getJson('/api/info-rekening')->assertNotFound();
        $this->sebagai($this->admin())->putJson('/api/admin/pembayaran/1/verifikasi', ['status' => 'Lunas'])->assertNotFound();
    }
}
