<?php

namespace Tests\Feature;

use App\Models\Desain3D;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class PesananTest extends TestCase
{
    use BantuanTes, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->siapkanKatalog();
    }

    public function test_katalog_publik_menampilkan_produk_dan_tier_harga(): void
    {
        $this->getJson('/api/katalog')
            ->assertOk()
            ->assertJsonCount(2, 'produk')
            ->assertJsonPath('produk.0.harga.0.harga_satuan', 70000)
            ->assertJsonPath('min_kuantitas', 12);
    }

    public function test_katalog_memberi_nomor_whatsapp_admin_untuk_tombol_tanya_cs(): void
    {
        $this->aktifkanFonnte();

        $this->getJson('/api/katalog')->assertJsonPath('whatsapp_admin', '089999999999');
    }

    public static function tierHarga(): array
    {
        return [
            'pendek 12 pcs' => ['short', 12, 70000],
            'pendek 23 pcs' => ['short', 23, 70000],
            'pendek 24 pcs' => ['short', 24, 65000],
            'pendek 100 pcs' => ['short', 100, 65000],
            'pendek 101 pcs' => ['short', 101, 60000],
            'panjang 12 pcs' => ['long', 12, 80000],
            'panjang 50 pcs' => ['long', 50, 75000],
            'panjang 150 pcs' => ['long', 150, 70000],
        ];
    }

    #[DataProvider('tierHarga')]
    public function test_harga_dihitung_dari_tier_total_kuantitas(string $lengan, int $jumlah, int $hargaSatuan): void
    {
        $produk = $lengan === 'short' ? $this->pendek : $this->panjang;
        $setengah = intdiv($jumlah, 2);

        $this->sebagai($this->pelanggan())->postJson('/api/pesanan', $this->dataPesanan([
            'produk_id' => $produk->id,
            'items' => [
                ['tipe_ukuran' => 'standard', 'ukuran' => 'L', 'kuantitas' => $setengah],
                ['tipe_ukuran' => 'standard', 'ukuran' => 'XL', 'kuantitas' => $jumlah - $setengah],
            ],
        ]))
            ->assertCreated()
            ->assertJsonPath('data.total_kuantitas', $jumlah)
            ->assertJsonPath('data.total_harga', $hargaSatuan * $jumlah)
            ->assertJsonPath('data.detail.0.subtotal', $hargaSatuan * $setengah)
            ->assertJsonPath('data.status_pesanan', 'Menunggu Pembayaran');
    }

    public function test_kurang_dari_12_pcs_ditolak(): void
    {
        $this->sebagai($this->pelanggan())->postJson('/api/pesanan', $this->dataPesanan([
            'items' => [['tipe_ukuran' => 'standard', 'ukuran' => 'M', 'kuantitas' => 11]],
        ]))
            ->assertUnprocessable()
            ->assertJsonPath('errors.items.0', 'Minimal pemesanan 12 pcs. Sekarang baru 11 pcs.');
    }

    public function test_kombinasi_tanpa_harga_ditolak(): void
    {
        $this->sebagai($this->pelanggan())->postJson('/api/pesanan', $this->dataPesanan(['jenis_sablon' => 'DTF']))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('jenis_bahan');
    }

    public function test_ukuran_custom_wajib_lengkap(): void
    {
        $this->sebagai($this->pelanggan())->postJson('/api/pesanan', $this->dataPesanan([
            'items' => [['tipe_ukuran' => 'custom', 'panjang_badan' => 70, 'kuantitas' => 12]],
        ]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['items.0.lebar_dada', 'items.0.panjang_lengan', 'items.0.lebar_bahu']);
    }

    public function test_tidak_bisa_pakai_desain_milik_orang_lain(): void
    {
        $desainOrang = Desain3D::create(['pelanggan_id' => $this->pelanggan()->id, 'warna_dasar' => '#000000']);

        $this->sebagai($this->pelanggan())->postJson('/api/pesanan', $this->dataPesanan(['desain_id' => $desainOrang->id]))
            ->assertUnprocessable()
            ->assertJsonValidationErrors('desain_id');
    }

    public function test_kode_pesanan_berurutan_per_hari(): void
    {
        $budi = $this->pelanggan();
        $a = $this->buatPesanan($budi);
        $b = $this->buatPesanan($budi);

        $this->assertMatchesRegularExpression('/^PAS-\d{6}-0001$/', $a->kode_pesanan);
        $this->assertStringEndsWith('-0002', $b->kode_pesanan);
    }

    public function test_riwayat_hanya_milik_sendiri_dan_pesanan_orang_lain_404(): void
    {
        $budi = $this->pelanggan();
        $rina = $this->pelanggan();
        $milikRina = $this->buatPesanan($rina);
        $this->buatPesanan($budi);

        $this->sebagai($budi)->getJson('/api/pesanan')->assertOk()->assertJsonCount(1, 'data');
        $this->sebagai($budi)->getJson("/api/pesanan/{$milikRina->id}")->assertNotFound();
    }

    public function test_batal_hanya_saat_menunggu_pembayaran(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/batal")
            ->assertOk()
            ->assertJsonPath('data.status_pesanan', 'Dibatalkan');

        $lain = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$lain->id}/bayar", ['skema' => 'lunas']);
        $this->sebagai($budi)->postJson("/api/pesanan/{$lain->id}/batal")->assertUnprocessable();
    }

    public function test_admin_tidak_bisa_pakai_endpoint_customer(): void
    {
        $this->sebagai($this->admin())->postJson('/api/pesanan', $this->dataPesanan())->assertForbidden();
    }
}
