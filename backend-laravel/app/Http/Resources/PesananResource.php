<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PesananResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $dibayar = $this->relationLoaded('pembayaran')
            ? (float) $this->pembayaran->where('status_pembayaran', 'Lunas')->sum('nominal_bayar')
            : null;

        return [
            'id' => $this->id,
            'kode_pesanan' => $this->kode_pesanan,
            'pelanggan' => new UserResource($this->whenLoaded('pelanggan')),
            'produk' => new ProdukResource($this->whenLoaded('produk')),
            'desain_id' => $this->desain_id,
            'desain' => new DesainResource($this->whenLoaded('desain')),
            'jenis_bahan' => $this->jenis_bahan,
            'jenis_sablon' => $this->jenis_sablon,
            'total_kuantitas' => $this->total_kuantitas,
            'total_harga' => (float) $this->total_harga,
            'total_dibayar' => $dibayar,
            'sisa_tagihan' => $dibayar === null ? null : max(0, (float) $this->total_harga - $dibayar),
            'nomor_whatsapp' => $this->nomor_whatsapp,
            'catatan' => $this->catatan,
            'status_pesanan' => $this->status_pesanan,
            'kurir' => $this->kurir,
            'nomor_resi' => $this->nomor_resi,
            'dikirim_pada' => $this->dikirim_pada?->toIso8601String(),
            'tanggal_pesanan' => $this->tanggal_pesanan?->toIso8601String(),
            'detail' => $this->whenLoaded('detail', fn () => $this->detail->map(fn ($d) => [
                'id' => $d->id,
                'tipe_ukuran' => $d->tipe_ukuran,
                'ukuran' => $d->ukuran,
                'panjang_badan' => $d->panjang_badan === null ? null : (float) $d->panjang_badan,
                'lebar_dada' => $d->lebar_dada === null ? null : (float) $d->lebar_dada,
                'panjang_lengan' => $d->panjang_lengan === null ? null : (float) $d->panjang_lengan,
                'lebar_bahu' => $d->lebar_bahu === null ? null : (float) $d->lebar_bahu,
                'kuantitas' => $d->kuantitas,
                'subtotal' => (float) $d->subtotal,
            ])),
            'pembayaran' => PembayaranResource::collection($this->whenLoaded('pembayaran')),
        ];
    }
}
