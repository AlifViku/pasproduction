<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pembayaran;
use App\Services\Pembayaran\SolosmartpayGateway;
use App\Services\PembayaranService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

// Webhook Solosmartpay. Tanda tangan: "sha256=" + HMAC-SHA256(secret, timestamp + "." + body mentah).
class WebhookSolosmartpayController extends Controller
{
    private const BATAS_UMUR_DETIK = 300;

    public function __invoke(Request $request, PembayaranService $service): JsonResponse
    {
        $secret = (string) config('services.solosmartpay.webhook_secret');
        $waktu = (string) $request->header('X-SoloSmartPay-Timestamp');
        $tanda = (string) $request->header('X-SoloSmartPay-Signature');
        $harapan = 'sha256='.hash_hmac('sha256', $waktu.'.'.$request->getContent(), $secret);

        if ($secret === '' || ! hash_equals($harapan, $tanda) || abs(time() - (int) $waktu) > self::BATAS_UMUR_DETIK) {
            return response()->json(['message' => 'Tanda tangan webhook tidak valid.'], 401);
        }

        // Pengiriman bisa diulang (at-least-once), jadi setiap event cukup diproses sekali.
        $idEvent = (string) $request->input('id');
        if ($idEvent !== '' && ! Cache::add("ssp-event:{$idEvent}", true, now()->addDays(3))) {
            return response()->json(['message' => 'Sudah diproses.']);
        }

        $invoice = (array) $request->input('data', []);
        $pembayaran = isset($invoice['id'])
            ? Pembayaran::where('payment_gateway', 'solosmartpay')->where('referensi_gateway', (string) $invoice['id'])->first()
            : null;

        if (! $pembayaran) {
            // Termasuk event webhook.test dari tombol tes di Developer Hub.
            return response()->json(['message' => 'Diterima.']);
        }

        // Nominal di invoice harus sama dengan tagihan kita sebelum ditandai lunas.
        if ((int) ($invoice['amount'] ?? 0) !== (int) round((float) $pembayaran->nominal_bayar)) {
            Log::warning('Nominal webhook Solosmartpay tidak cocok', ['pembayaran' => $pembayaran->id, 'invoice' => $invoice['id']]);

            return response()->json(['message' => 'Nominal tidak cocok.'], 422);
        }

        $service->terapkan($pembayaran, SolosmartpayGateway::keHasil($invoice));

        return response()->json(['message' => 'Diterima.']);
    }
}
