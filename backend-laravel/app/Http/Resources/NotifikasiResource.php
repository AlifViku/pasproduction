<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotifikasiResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'pesanan_id' => $this->pesanan_id,
            'nomor_tujuan' => $this->nomor_tujuan,
            'pesan' => $this->pesan,
            'status_kirim' => $this->status_kirim,
            'tanggal_kirim' => $this->tanggal_kirim?->toIso8601String(),
        ];
    }
}
