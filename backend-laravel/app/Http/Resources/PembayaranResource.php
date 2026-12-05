<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PembayaranResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'pesanan_id' => $this->pesanan_id,
            'pesanan' => $this->whenLoaded('pesanan', fn () => [
                'id' => $this->pesanan->id,
                'kode_pesanan' => $this->pesanan->kode_pesanan,
                'total_harga' => (float) $this->pesanan->total_harga,
                'status_pesanan' => $this->pesanan->status_pesanan,
            ]),
            'pelanggan' => new UserResource($this->whenLoaded('pelanggan')),
            'skema_pembayaran' => $this->skema_pembayaran,
            'kanal_pembayaran' => $this->kanal_pembayaran,
            'payment_gateway' => $this->payment_gateway,
            'referensi_gateway' => $this->referensi_gateway,
            'nominal_bayar' => (float) $this->nominal_bayar,
            'sisa_tagihan' => (float) $this->sisa_tagihan,
            'status_pembayaran' => $this->status_pembayaran,
            'ada_bukti_transfer' => (bool) $this->bukti_transfer,
            'catatan_verifikasi' => $this->catatan_verifikasi,
            'tanggal_bayar' => $this->tanggal_bayar?->toIso8601String(),
            'dibuat_pada' => $this->created_at?->toIso8601String(),
        ];
    }
}
