<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class HargaProdukResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'produk_id' => $this->produk_id,
            'jenis_bahan' => $this->jenis_bahan,
            'jenis_sablon' => $this->jenis_sablon,
            'min_kuantitas' => $this->min_kuantitas,
            'maks_kuantitas' => $this->maks_kuantitas,
            'harga_satuan' => (float) $this->harga_satuan,
        ];
    }
}
