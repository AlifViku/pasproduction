<?php

namespace Tests\Feature;

use App\Models\Notifikasi;
use App\Models\PengaturanSistem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class AdminPesananTest extends TestCase
{
    use BantuanTes, RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->siapkanKatalog();
    }

    public function test_belum_bayar_tidak_bisa_masuk_produksi(): void
    {
        $pesanan = $this->buatPesanan($this->pelanggan());

        $this->sebagai($this->admin())->putJson("/api/admin/pesanan/{$pesanan->id}/status", ['status' => 'Penjahitan'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.status.0', 'Pesanan belum dibayar, jadi belum bisa masuk produksi.');
    }

    public function test_dp_belum_lunas_tidak_bisa_lewat_quality_control(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp']);

        $url = "/api/admin/pesanan/{$pesanan->id}/status";
        // Melompat langsung ke pengiriman juga ditolak.
        $this->sebagai($this->admin())->putJson($url, ['status' => 'Dalam Pengiriman'])->assertUnprocessable();
        foreach (['Desain Direview', 'Pemotongan Kain', 'Sablon/Bordir', 'Penjahitan', 'Quality Control'] as $status) {
            $this->sebagai($this->admin())->putJson($url, ['status' => $status])->assertOk();
        }
        foreach (['Dalam Pengiriman', 'Selesai'] as $status) {
            $this->sebagai($this->admin())->putJson($url, ['status' => $status, 'kurir' => 'JNE', 'nomor_resi' => 'JNE123'])
                ->assertUnprocessable()
                ->assertJsonPath('errors.status.0', 'Pesanan belum lunas, jadi belum bisa dikirim. Kirim pengingat pelunasan dulu.');
        }

        // Setelah pelunasan lewat gateway, pesanan bisa dikirim.
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'pelunasan'])->assertCreated();
        $this->sebagai($this->admin())->putJson($url, ['status' => 'Dalam Pengiriman', 'kurir' => 'JNE', 'nomor_resi' => 'JNE123'])->assertOk();
    }

    public function test_dalam_pengiriman_wajib_kurir_dan_resi_lalu_wa_berisi_resi(): void
    {
        $this->aktifkanFonnte();
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'lunas']);
        $url = "/api/admin/pesanan/{$pesanan->id}/status";

        $this->sebagai($this->admin())->putJson($url, ['status' => 'Dalam Pengiriman'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['kurir', 'nomor_resi']);
        $this->assertNotSame('Dalam Pengiriman', $pesanan->fresh()->status_pesanan);

        $this->sebagai($this->admin())->putJson($url, ['status' => 'Dalam Pengiriman', 'kurir' => 'SiCepat', 'nomor_resi' => 'SCP999'])
            ->assertOk()
            ->assertJsonPath('data.kurir', 'SiCepat')
            ->assertJsonPath('data.nomor_resi', 'SCP999');
        $this->assertNotNull($pesanan->fresh()->dikirim_pada);
        $pesan = Notifikasi::where('pesanan_id', $pesanan->id)->latest('id')->value('pesan');
        $this->assertStringContainsString('SCP999', $pesan);
    }

    public function test_status_tidak_dikenal_ditolak(): void
    {
        $pesanan = $this->buatPesanan($this->pelanggan());

        $this->sebagai($this->admin())->putJson("/api/admin/pesanan/{$pesanan->id}/status", ['status' => 'Diproses'])
            ->assertUnprocessable();
    }

    public function test_update_status_mengirim_wa_dan_tercatat(): void
    {
        $this->aktifkanFonnte();
        $budi = $this->pelanggan(['nama' => 'Budi']);
        $pesanan = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'lunas']);

        $this->sebagai($this->admin())->putJson("/api/admin/pesanan/{$pesanan->id}/status", ['status' => 'Desain Direview'])->assertOk();

        $log = Notifikasi::where('pesanan_id', $pesanan->id)->latest('id')->first();
        $this->assertSame('sent', $log->status_kirim);
        $this->assertSame('6281234567890', $log->nomor_tujuan);
        $this->assertStringContainsString('sedang dicek tim kami', $log->pesan);
    }

    public function test_status_hanya_bisa_maju_tidak_bisa_mundur(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'lunas']);
        $admin = $this->admin();
        $url = "/api/admin/pesanan/{$pesanan->id}/status";

        // Boleh melewati tahap.
        $this->sebagai($admin)->putJson($url, ['status' => 'Penjahitan'])->assertOk();
        // Tidak bisa mundur atau tetap.
        $this->sebagai($admin)->putJson($url, ['status' => 'Desain Direview'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.status.0', 'Status tidak bisa mundur atau tetap di Penjahitan.');
        $this->sebagai($admin)->putJson($url, ['status' => 'Penjahitan'])->assertUnprocessable();

        $this->sebagai($admin)->putJson($url, ['status' => 'Selesai'])->assertOk();
        $this->sebagai($admin)->putJson($url, ['status' => 'Dalam Pengiriman', 'kurir' => 'JNE', 'nomor_resi' => 'JNE123'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.status.0', 'Pesanan ini sudah selesai.');
    }

    public function test_pesanan_baru_kirim_wa_ke_pelanggan_dan_admin_tanpa_rekening_karangan(): void
    {
        $this->aktifkanFonnte();
        $pesanan = $this->buatPesanan($this->pelanggan());

        $logs = Notifikasi::where('pesanan_id', $pesanan->id)->get();
        $this->assertSame(['6281234567890', '6289999999999'], $logs->pluck('nomor_tujuan')->all());
        $this->assertStringNotContainsString('123-456', $logs[0]->pesan);
        $this->assertStringContainsString('Rp840.000', $logs[0]->pesan);
        Http::assertSentCount(2);
    }

    public function test_preferensi_mati_tidak_mengirim_wa(): void
    {
        $this->aktifkanFonnte();
        PengaturanSistem::aktif()->update(['preferensi_notifikasi' => ['pelanggan_pesanan_baru' => false, 'admin_pesanan_baru' => false]]);

        $this->buatPesanan($this->pelanggan());

        $this->assertSame(0, Notifikasi::count());
    }

    public function test_tanpa_token_wa_pesanan_tetap_jalan_dan_log_gagal(): void
    {
        $pesanan = $this->buatPesanan($this->pelanggan());

        $this->assertSame('failed', Notifikasi::where('pesanan_id', $pesanan->id)->first()->status_kirim);
        Http::assertNothingSent();
    }

    public function test_pengingat_pelunasan_hanya_untuk_yang_masih_ada_sisa(): void
    {
        $this->aktifkanFonnte();
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($this->admin())->postJson("/api/admin/pesanan/{$pesanan->id}/pengingat-pelunasan")->assertUnprocessable();

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp']);
        $this->sebagai($this->admin())->postJson("/api/admin/pesanan/{$pesanan->id}/pengingat-pelunasan")
            ->assertOk()
            ->assertJsonPath('terkirim', true);
    }

    public function test_daftar_pesanan_admin_bisa_difilter_dan_dicari(): void
    {
        $budi = $this->pelanggan(['nama' => 'Budi Santoso']);
        $rina = $this->pelanggan(['nama' => 'Rina']);
        $this->buatPesanan($budi);
        $bayar = $this->buatPesanan($rina);
        $this->sebagai($rina)->postJson("/api/pesanan/{$bayar->id}/bayar", ['skema' => 'lunas']);

        $admin = $this->admin();
        $this->sebagai($admin)->getJson('/api/admin/pesanan')->assertJsonCount(2, 'data');
        $this->sebagai($admin)->getJson('/api/admin/pesanan?status=Pembayaran Diterima')->assertJsonCount(1, 'data');
        $this->sebagai($admin)->getJson('/api/admin/pesanan?cari=budi')->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.pelanggan.nama', 'Budi Santoso');
    }

    public function test_dashboard_dan_keuangan_menghitung_dari_data_asli(): void
    {
        $budi = $this->pelanggan();
        $a = $this->buatPesanan($budi);
        $b = $this->buatPesanan($budi, ['items' => [['tipe_ukuran' => 'standard', 'ukuran' => 'L', 'kuantitas' => 24]]]);
        $this->sebagai($budi)->postJson("/api/pesanan/{$a->id}/bayar", ['skema' => 'lunas']);
        $this->sebagai($budi)->postJson("/api/pesanan/{$b->id}/bayar", ['skema' => 'dp']);

        $admin = $this->admin();
        $this->sebagai($admin)->getJson('/api/admin/dashboard')
            ->assertJsonPath('total_pesanan', 2)
            ->assertJsonPath('jumlah_per_status.Pembayaran Diterima', 2)
            ->assertJsonPath('total_pendapatan', 840000 + 780000);

        $this->sebagai($admin)->getJson('/api/admin/keuangan')
            ->assertJsonPath('total_pendapatan', 840000 + 780000)
            ->assertJsonPath('total_transaksi_berhasil', 2)
            ->assertJsonPath('total_piutang', 780000)
            ->assertJsonPath('rata_rata_nilai_order', (840000 + 1560000) / 2);
    }

    public function test_admin_menonaktifkan_pelanggan_mencabut_tokennya(): void
    {
        $budi = $this->pelanggan();
        $budi->createToken('hp');

        $this->sebagai($this->admin())->putJson("/api/admin/pelanggan/{$budi->id}/status", ['status' => 'inactive'])
            ->assertOk()
            ->assertJsonPath('data.status', 'inactive');
        $this->assertSame(0, $budi->tokens()->count());

        $this->sebagai($this->admin())->getJson('/api/admin/pelanggan?status=inactive')->assertJsonCount(1, 'data');
    }

    public function test_admin_isi_resi_dan_pelanggan_melihatnya(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($this->admin())->putJson("/api/admin/pesanan/{$pesanan->id}/pengiriman", ['kurir' => 'JNE', 'nomor_resi' => 'JNE123'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('nomor_resi');

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'lunas']);
        // Sudah dibayar tapi belum Dalam Pengiriman: masih ditolak.
        $this->sebagai($this->admin())->putJson("/api/admin/pesanan/{$pesanan->id}/pengiriman", ['kurir' => 'JNE', 'nomor_resi' => 'JNE123'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.nomor_resi.0', 'Ubah status ke Dalam Pengiriman dulu sebelum mengisi resi.');

        $this->sebagai($this->admin())->putJson("/api/admin/pesanan/{$pesanan->id}/status", ['status' => 'Dalam Pengiriman', 'kurir' => 'TIKI', 'nomor_resi' => 'AWAL1'])->assertOk();
        $this->sebagai($this->admin())->putJson("/api/admin/pesanan/{$pesanan->id}/pengiriman", ['kurir' => 'JNE', 'nomor_resi' => 'JNE123'])
            ->assertOk()
            ->assertJsonPath('data.kurir', 'JNE')
            ->assertJsonPath('data.nomor_resi', 'JNE123');

        $this->sebagai($budi)->getJson("/api/pesanan/{$pesanan->id}")->assertJsonPath('data.nomor_resi', 'JNE123');
        $this->assertNotNull($pesanan->fresh()->dikirim_pada);
        $this->sebagai($budi)->putJson("/api/admin/pesanan/{$pesanan->id}/pengiriman", ['kurir' => 'JNE', 'nomor_resi' => 'X'])->assertForbidden();
    }

    public function test_admin_tidak_bisa_membatalkan_pesanan(): void
    {
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($this->admin())->putJson("/api/admin/pesanan/{$pesanan->id}/status", ['status' => 'Dibatalkan'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('status');

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/batal")->assertOk();
        $this->sebagai($this->admin())->putJson("/api/admin/pesanan/{$pesanan->id}/status", ['status' => 'Menunggu Pembayaran'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.status.0', 'Pesanan ini sudah dibatalkan pelanggan.');
    }

    public function test_masuk_quality_control_mengirim_pengingat_pelunasan_untuk_pesanan_dp(): void
    {
        $this->aktifkanFonnte();
        $budi = $this->pelanggan();
        $dp = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$dp->id}/bayar", ['skema' => 'dp']);
        $lunas = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$lunas->id}/bayar", ['skema' => 'lunas']);
        $admin = $this->admin();

        // Sebelum Quality Control belum ada pengingat.
        $this->sebagai($admin)->putJson("/api/admin/pesanan/{$dp->id}/status", ['status' => 'Penjahitan'])->assertOk();
        $this->assertSame(0, Notifikasi::where('pesanan_id', $dp->id)->where('pesan', 'like', '%sudah masuk tahap akhir%')->count());

        $this->sebagai($admin)->putJson("/api/admin/pesanan/{$dp->id}/status", ['status' => 'Quality Control'])->assertOk();
        $this->assertSame(1, Notifikasi::where('pesanan_id', $dp->id)->where('pesan', 'like', '%sudah masuk tahap akhir%')->count());

        // Pesanan lunas tidak pernah dapat pengingat.
        $this->sebagai($admin)->putJson("/api/admin/pesanan/{$lunas->id}/status", ['status' => 'Quality Control'])->assertOk();
        $this->assertSame(0, Notifikasi::where('pesanan_id', $lunas->id)->where('pesan', 'like', '%sudah masuk tahap akhir%')->count());
    }
}
