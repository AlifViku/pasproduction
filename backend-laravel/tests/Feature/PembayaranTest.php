<?php

namespace Tests\Feature;

use App\Models\Pembayaran;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PembayaranTest extends TestCase
{
    use BantuanTes, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->siapkanKatalog();
        Storage::fake('local');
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

    public function test_bukti_pelunasan_diverifikasi_admin(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp']);

        $idBayar = $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bukti-pelunasan", [
            'bukti_transfer' => $this->gambar('bukti.png'),
        ])
            ->assertCreated()
            ->assertJsonPath('data.status_pembayaran', 'Menunggu Verifikasi')
            ->json('data.id');

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bukti-pelunasan", [
            'bukti_transfer' => $this->gambar('lagi.png'),
        ])->assertUnprocessable();

        $this->sebagai($this->admin())->getJson('/api/admin/pembayaran?status=Menunggu Verifikasi')->assertJsonCount(1, 'data');
        $this->sebagai($this->admin())->putJson("/api/admin/pembayaran/{$idBayar}/verifikasi", ['status' => 'Lunas'])
            ->assertOk()
            ->assertJsonPath('data.status_pembayaran', 'Lunas');

        $this->sebagai($budi)->getJson("/api/pesanan/{$pesanan->id}")->assertJsonPath('data.sisa_tagihan', 0);
    }

    public function test_penolakan_wajib_ada_catatan_dan_pelanggan_bisa_unggah_ulang(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp']);
        $id = $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bukti-pelunasan", [
            'bukti_transfer' => $this->gambar('bukti.png'),
        ])->json('data.id');

        $this->sebagai($this->admin())->putJson("/api/admin/pembayaran/{$id}/verifikasi", ['status' => 'Ditolak'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('catatan');
        $this->sebagai($this->admin())->putJson("/api/admin/pembayaran/{$id}/verifikasi", ['status' => 'Ditolak', 'catatan' => 'Nominal kurang'])
            ->assertOk();

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bukti-pelunasan", [
            'bukti_transfer' => $this->gambar('ulang.png'),
        ])->assertCreated();
    }

    public function test_bukti_transfer_hanya_bisa_dilihat_pemilik_dan_admin(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp']);
        $id = $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bukti-pelunasan", [
            'bukti_transfer' => $this->gambar('bukti.png'),
        ])->json('data.id');

        $this->assertTrue(Storage::disk('local')->exists(Pembayaran::find($id)->bukti_transfer));
        $this->sebagai($budi)->get("/api/pembayaran/{$id}/bukti")->assertOk();
        $this->sebagai($this->admin())->get("/api/pembayaran/{$id}/bukti")->assertOk();
        $this->sebagai($this->pelanggan())->getJson("/api/pembayaran/{$id}/bukti")->assertNotFound();
    }
}
