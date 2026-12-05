<?php

namespace Tests\Feature;

use App\Models\Pembayaran;
use App\Services\Pembayaran\PaymentGateway;
use App\Services\Pembayaran\SolosmartpayGateway;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SolosmartpayTest extends TestCase
{
    use BantuanTes, RefreshDatabase;

    private const SECRET = 'rahasia-webhook-tes';

    protected function setUp(): void
    {
        parent::setUp();
        $this->siapkanKatalog();
        config([
            'services.pembayaran.driver' => 'solosmartpay',
            'services.solosmartpay.token' => 'ssp_test_tes',
            'services.solosmartpay.base_url' => 'https://ssp.test/v1',
            'services.solosmartpay.webhook_secret' => self::SECRET,
        ]);
        $this->app->forgetInstance(PaymentGateway::class);
    }

    private function invoice(array $ubah = []): array
    {
        return array_merge([
            'id' => 'inv_123',
            'status' => 'pending',
            'provisioning_status' => 'ready',
            'amount' => 420000,
            'checkout_url' => 'https://ssp.test/pay/inv_123',
        ], $ubah);
    }

    private function kirimWebhook(array $data, string $tipe = 'payment.paid', ?string $secret = null, ?int $waktu = null)
    {
        $body = json_encode(['id' => 'evt_'.uniqid(), 'type' => $tipe, 'data' => $data]);
        $waktu ??= time();
        $tanda = 'sha256='.hash_hmac('sha256', $waktu.'.'.$body, $secret ?? self::SECRET);

        return $this->call('POST', '/api/webhook/solosmartpay', [], [], [], [
            'CONTENT_TYPE' => 'application/json',
            'HTTP_ACCEPT' => 'application/json',
            'HTTP_X_SOLOSMARTPAY_SIGNATURE' => $tanda,
            'HTTP_X_SOLOSMARTPAY_TIMESTAMP' => (string) $waktu,
        ], $body);
    }

    public function test_bayar_membuat_invoice_qris_dan_menunggu(): void
    {
        Http::fake([
            'ssp.test/v1/qris' => Http::response(['data' => $this->invoice()], 202),
            'api.fonnte.com/*' => Http::response(['status' => true]),
        ]);
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'qris'])
            ->assertCreated()
            ->assertJsonPath('data.status_pembayaran', 'Menunggu Pembayaran')
            ->assertJsonPath('data.url_bayar', 'https://ssp.test/pay/inv_123')
            ->assertJsonPath('data.payment_gateway', 'solosmartpay');

        Http::assertSent(fn ($r) => $r->url() === 'https://ssp.test/v1/qris'
            && $r->header('X-API-Token')[0] === 'ssp_test_tes'
            && $r['amount'] === 420000
            && $r->hasHeader('Idempotency-Key'));
        $this->assertSame('Menunggu Pembayaran', $pesanan->fresh()->status_pesanan);
    }

    public function test_metode_lainnya_memakai_payments_dengan_method_all(): void
    {
        Http::fake(['ssp.test/v1/payments' => Http::response(['data' => $this->invoice()], 202)]);
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'lunas', 'kanal' => 'lainnya'])->assertCreated();

        Http::assertSent(fn ($r) => $r->url() === 'https://ssp.test/v1/payments' && $r['method'] === 'all' && $r['amount'] === 840000);
    }

    public function test_bayar_lagi_dengan_pilihan_sama_memakai_invoice_yang_sama(): void
    {
        Http::fake([
            'ssp.test/v1/qris' => Http::response(['data' => $this->invoice()], 202),
            'ssp.test/v1/qris/inv_123' => Http::response(['data' => $this->invoice()]),
        ]);
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $pertama = $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'qris'])->json('data.id');
        $kedua = $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'qris'])->json('data.id');

        $this->assertSame($pertama, $kedua);
        $this->assertSame(1, Pembayaran::count());
    }

    public function test_webhook_paid_menandai_lunas_dan_pesanan_masuk_produksi(): void
    {
        Http::fake(['ssp.test/v1/qris' => Http::response(['data' => $this->invoice()], 202), 'api.fonnte.com/*' => Http::response(['status' => true])]);
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'qris']);

        $this->kirimWebhook($this->invoice(['status' => 'paid', 'checkout_url' => null]))->assertOk();

        $this->assertSame('Lunas', Pembayaran::first()->status_pembayaran);
        $this->assertSame('Pembayaran Diterima', $pesanan->fresh()->status_pesanan);
    }

    public function test_webhook_dengan_tanda_tangan_salah_atau_basi_ditolak(): void
    {
        $this->kirimWebhook($this->invoice(['status' => 'paid']), secret: 'salah')->assertUnauthorized();
        $this->kirimWebhook($this->invoice(['status' => 'paid']), waktu: time() - 600)->assertUnauthorized();
    }

    public function test_webhook_nominal_tidak_cocok_tidak_melunasi(): void
    {
        Http::fake(['ssp.test/v1/qris' => Http::response(['data' => $this->invoice()], 202)]);
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'qris']);

        $this->kirimWebhook($this->invoice(['status' => 'paid', 'amount' => 1000]))->assertUnprocessable();

        $this->assertSame('Menunggu Pembayaran', Pembayaran::first()->status_pembayaran);
    }

    public function test_cek_status_menyinkronkan_invoice_kedaluwarsa(): void
    {
        Http::fake([
            'ssp.test/v1/qris' => Http::response(['data' => $this->invoice()], 202),
            'ssp.test/v1/qris/inv_123' => Http::response(['data' => $this->invoice(['status' => 'expired'])]),
        ]);
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);
        $id = $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'qris'])->json('data.id');

        $this->sebagai($budi)->getJson("/api/pembayaran/{$id}")->assertOk()->assertJsonPath('data.status_pembayaran', 'Gagal');
        $this->sebagai($this->pelanggan())->getJson("/api/pembayaran/{$id}")->assertNotFound();
    }

    public function test_gateway_menolak_mengembalikan_pesan_yang_jelas(): void
    {
        Http::fake(['ssp.test/v1/qris' => Http::response(['message' => 'KYC belum disetujui'], 422)]);
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'qris'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.kanal.0', 'Payment gateway menolak transaksi: KYC belum disetujui.');
        $this->assertSame('Gagal', Pembayaran::first()->status_pembayaran);
        $this->assertInstanceOf(SolosmartpayGateway::class, app(PaymentGateway::class));
    }

    public function test_qris_mengirim_gambar_qr_dan_nominal_tepat(): void
    {
        Http::fake(['ssp.test/v1/qris' => Http::response(['data' => $this->invoice([
            'total_amount' => 420123,
            'qris_image' => 'data:image/png;base64,AAAA',
            'expires_at' => '2026-12-05T16:00:00+07:00',
        ])], 202)]);
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'qris'])
            ->assertCreated()
            ->assertJsonPath('gateway.qris_image', 'data:image/png;base64,AAAA')
            ->assertJsonPath('gateway.total_bayar', 420123)
            ->assertJsonPath('gateway.kedaluwarsa', '2026-12-05T16:00:00+07:00');
    }

    public function test_va_memakai_kode_bank_dan_mengirim_nomor_va(): void
    {
        Http::fake(['ssp.test/v1/payments' => Http::response(['data' => $this->invoice(['va_number' => '8808123'])], 202)]);
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'va_BR'])
            ->assertCreated()
            ->assertJsonPath('gateway.nomor_va', '8808123');

        Http::assertSent(fn ($r) => $r->url() === 'https://ssp.test/v1/payments' && $r['method'] === 'BR');
        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'va_br; drop'])->assertUnprocessable();
    }

    public function test_daftar_bank_va_hanya_grup_va(): void
    {
        Http::fake(['ssp.test/v1/payment-methods' => Http::response(['data' => [
            ['code' => 'BR', 'name' => 'BRI Virtual Account', 'group' => 'va'],
            ['code' => 'OV', 'name' => 'OVO', 'group' => 'ewallet'],
            ['code' => 'FT', 'name' => 'Gerai Retail', 'group' => 'retail'],
        ]])]);

        $this->sebagai($this->pelanggan())->getJson('/api/metode-bayar')
            ->assertOk()
            ->assertJsonCount(1, 'bank_va')
            ->assertJsonPath('bank_va.0', ['kode' => 'BR', 'nama' => 'BRI'])
            ->assertJsonPath('ewallet.0.kode', 'OV')
            ->assertJsonPath('gerai.0.kode', 'FT');
    }

    public function test_ewallet_memakai_kode_metode_dan_mengirim_url_bayar(): void
    {
        Http::fake(['ssp.test/v1/payments' => Http::response(['data' => $this->invoice(['payment_url' => 'https://ssp.test/ovo/inv_123'])], 202)]);
        $budi = $this->pelanggan();
        $pesanan = $this->buatPesanan($budi);

        $this->sebagai($budi)->postJson("/api/pesanan/{$pesanan->id}/bayar", ['skema' => 'dp', 'kanal' => 'ew_OV'])
            ->assertCreated()
            ->assertJsonPath('gateway.url_metode', 'https://ssp.test/ovo/inv_123');

        Http::assertSent(fn ($r) => $r->url() === 'https://ssp.test/v1/payments' && $r['method'] === 'OV');
    }
}
