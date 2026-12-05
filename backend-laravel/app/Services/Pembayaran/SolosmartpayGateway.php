<?php

namespace App\Services\Pembayaran;

use App\Models\Pembayaran;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;

// Solosmartpay (https://solosmartpay.com/docs). Kanal:
// - qris: /qris, gambar QR ditampilkan di web kita.
// - va_<KODE> (mis. va_BR): /payments dengan kode bank, nomor VA ditampilkan di web kita.
// - ew_<KODE> / rt_<KODE> (e-wallet / gerai): /payments dengan kode metode, pelanggan membayar lewat payment_url.
// - lainnya: /payments dengan method "all", pelanggan memilih sendiri di halaman Solosmartpay.
class SolosmartpayGateway implements PaymentGateway
{
    private const STATUS_GAGAL = ['expired', 'cancelled', 'failed'];

    public function __construct(
        private string $token,
        private string $baseUrl,
        private ?string $urlKembali = null,
    ) {}

    public function nama(): string
    {
        return 'solosmartpay';
    }

    public function buatTransaksi(Pembayaran $pembayaran): HasilPembayaran
    {
        $pembayaran->loadMissing('pesanan');
        $qris = $this->pakaiQris($pembayaran);

        $body = [
            'amount' => (int) round((float) $pembayaran->nominal_bayar),
            'reference' => "{$pembayaran->pesanan->kode_pesanan}-{$pembayaran->id}",
        ];
        if (! $qris) {
            $body['method'] = $this->kodeBank($pembayaran) ?? 'all';
        }
        // Solosmartpay hanya menerima redirect https, jadi saat dev di localhost bagian ini dilewati.
        if ($this->urlKembali && str_starts_with($this->urlKembali, 'https://')) {
            $body['redirect_url'] = $this->urlKembali;
        }

        $res = $this->http()
            ->withHeaders(['Idempotency-Key' => "pas-bayar-{$pembayaran->id}"])
            ->post($qris ? 'qris' : 'payments', $body);
        $this->pastikanBerhasil($res);

        // Invoice disiapkan di latar belakang; tunggu sebentar sampai link bayarnya siap.
        $invoice = $res->json('data');
        for ($i = 0; $i < 5 && in_array($invoice['provisioning_status'] ?? 'ready', ['queued', 'processing'], true); $i++) {
            sleep(2);
            $invoice = $this->ambil($qris, $invoice['id'])->json('data') ?? $invoice;
        }

        return $this->keHasil($invoice);
    }

    public function cekStatus(Pembayaran $pembayaran): HasilPembayaran
    {
        $res = $this->ambil($this->pakaiQris($pembayaran), (string) $pembayaran->referensi_gateway);
        $this->pastikanBerhasil($res);

        return $this->keHasil($res->json('data'));
    }

    public function batalkan(Pembayaran $pembayaran): void
    {
        // 409 berarti sudah dibayar atau kedaluwarsa; status akhirnya tetap diambil dari webhook atau cekStatus.
        $this->http()->delete(($this->pakaiQris($pembayaran) ? 'qris/' : 'payments/').$pembayaran->referensi_gateway);
    }

    public function daftarMetode(): array
    {
        $res = $this->http()->get('payment-methods');
        $metode = collect($res->successful() ? $res->json('data', []) : []);

        return collect(['va', 'ewallet', 'retail'])->mapWithKeys(fn (string $grup) => [$grup => $metode
            ->where('group', $grup)
            ->map(fn (array $m) => ['kode' => $m['code'], 'nama' => preg_replace('/\s*(Virtual Account|VA)$/i', '', $m['name'])])
            ->sortBy('nama')
            ->values()
            ->all()])->all();
    }

    public static function keHasil(array $invoice): HasilPembayaran
    {
        $status = $invoice['status'] ?? 'pending';

        return new HasilPembayaran(
            lunas: $status === 'paid',
            referensi: (string) $invoice['id'],
            urlBayar: $invoice['checkout_url'] ?? null,
            gagal: in_array($status, self::STATUS_GAGAL, true) || ($invoice['provisioning_status'] ?? null) === 'failed',
            // QRIS menambah kode unik, jadi pelanggan harus membayar total_amount, bukan amount.
            detail: [
                'total_bayar' => $invoice['total_amount'] ?? $invoice['amount'] ?? null,
                'kedaluwarsa' => $invoice['expires_at'] ?? null,
                'qris_image' => $invoice['qris_image'] ?? null,
                'nomor_va' => $invoice['va_number'] ?? null,
                // E-wallet dan gerai dibayar di halaman khusus metode itu.
                'url_metode' => $invoice['payment_url'] ?? null,
                'siap' => ($invoice['provisioning_status'] ?? 'ready') === 'ready',
            ],
        );
    }

    private function kodeBank(Pembayaran $pembayaran): ?string
    {
        return preg_match('/^(va|ew|rt)_(\w+)$/', (string) $pembayaran->kanal_pembayaran, $m) ? $m[2] : null;
    }

    private function pakaiQris(Pembayaran $pembayaran): bool
    {
        return $pembayaran->kanal_pembayaran === 'qris';
    }

    private function ambil(bool $qris, string $id): Response
    {
        return $this->http()->get(($qris ? 'qris/' : 'payments/').$id);
    }

    private function http(): PendingRequest
    {
        return Http::baseUrl($this->baseUrl)
            ->withHeaders(['X-API-Token' => $this->token])
            ->acceptJson()
            ->asJson()
            ->timeout(20);
    }

    private function pastikanBerhasil(Response $res): void
    {
        if ($res->successful()) {
            return;
        }

        $pesan = $res->json('message') ?? $res->json('error.message') ?? $res->json('error');
        throw ValidationException::withMessages([
            'kanal' => 'Payment gateway menolak transaksi'.(is_string($pesan) ? ": {$pesan}" : " (kode {$res->status()})").'.',
        ]);
    }
}
