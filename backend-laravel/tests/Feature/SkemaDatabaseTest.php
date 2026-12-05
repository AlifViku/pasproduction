<?php

namespace Tests\Feature;

use App\Models\Desain3D;
use App\Models\Pembayaran;
use App\Models\PengaturanSistem;
use App\Models\Pesanan;
use App\Models\Produk;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class SkemaDatabaseTest extends TestCase
{
    use RefreshDatabase;

    private function buatPesananLengkap(): Pesanan
    {
        $pelanggan = User::factory()->create();
        $produk = Produk::create(['nama_produk' => 'Kaos Lengan Pendek', 'harga_dasar' => 50000, 'tipe_lengan' => 'short']);
        $desain = Desain3D::create([
            'pelanggan_id' => $pelanggan->id,
            'warna_dasar' => '#ffffff',
            'posisi_decal' => [0, 0.04, 0.15],
            'konfigurasi' => ['logoFlipX' => true],
        ]);

        $pesanan = Pesanan::create([
            'kode_pesanan' => 'PAS-TEST-0001',
            'pelanggan_id' => $pelanggan->id,
            'produk_id' => $produk->id,
            'desain_id' => $desain->id,
            'jenis_bahan' => 'Cotton Combed 30s',
            'jenis_sablon' => 'DTF (Direct to Film)',
            'total_kuantitas' => 12,
            'total_harga' => 840000,
            'nomor_whatsapp' => '081234567890',
        ]);
        $pesanan->detail()->createMany([
            ['tipe_ukuran' => 'standard', 'ukuran' => 'M', 'kuantitas' => 10, 'subtotal' => 700000],
            ['tipe_ukuran' => 'custom', 'panjang_badan' => 72, 'lebar_dada' => 52, 'panjang_lengan' => 22, 'lebar_bahu' => 46, 'kuantitas' => 2, 'subtotal' => 140000],
        ]);

        return $pesanan;
    }

    public function test_pesanan_terhubung_ke_pelanggan_produk_desain_dan_detail(): void
    {
        $pesanan = $this->buatPesananLengkap()->fresh(['pelanggan', 'produk', 'desain', 'detail']);

        $this->assertSame('Menunggu Pembayaran', $pesanan->status_pesanan);
        $this->assertSame('short', $pesanan->produk->tipe_lengan);
        $this->assertSame(['logoFlipX' => true], $pesanan->desain->konfigurasi);
        $this->assertCount(2, $pesanan->detail);
        $this->assertSame(12, (int) $pesanan->detail->sum('kuantitas'));
        $this->assertTrue($pesanan->pelanggan->pesanan->contains($pesanan));
    }

    public function test_total_dibayar_hanya_menghitung_pembayaran_lunas(): void
    {
        $pesanan = $this->buatPesananLengkap();
        $data = ['pelanggan_id' => $pesanan->pelanggan_id, 'payment_gateway' => 'bypass'];

        $pesanan->pembayaran()->create($data + ['skema_pembayaran' => 'dp', 'nominal_bayar' => 420000, 'sisa_tagihan' => 420000, 'status_pembayaran' => 'Lunas']);
        $pesanan->pembayaran()->create($data + ['skema_pembayaran' => 'pelunasan', 'nominal_bayar' => 420000, 'status_pembayaran' => 'Menunggu Verifikasi']);

        $this->assertSame(420000.0, $pesanan->totalDibayar());
    }

    public function test_hapus_pesanan_ikut_menghapus_detail_dan_pembayaran(): void
    {
        $pesanan = $this->buatPesananLengkap();
        $pesanan->pembayaran()->create([
            'pelanggan_id' => $pesanan->pelanggan_id,
            'skema_pembayaran' => 'lunas',
            'nominal_bayar' => 840000,
        ]);

        $pesanan->delete();

        $this->assertSame(0, DB::table('detail_pesanan')->count());
        $this->assertSame(0, Pembayaran::count());
    }

    public function test_token_pengaturan_tersimpan_terenkripsi(): void
    {
        $pengaturan = PengaturanSistem::aktif();
        $pengaturan->update(['fonnte_token' => 'token-rahasia']);

        $mentah = DB::table('pengaturan_sistem')->value('fonnte_token');

        $this->assertNotSame('token-rahasia', $mentah);
        $this->assertSame('token-rahasia', $pengaturan->fresh()->fonnte_token);
        $this->assertArrayNotHasKey('fonnte_token', $pengaturan->toArray());
    }
}
