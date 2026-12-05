<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ProdukResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'nama_produk' => $this->nama_produk,
            'model' => $this->model,
            'tipe_lengan' => $this->tipe_lengan,
            'harga' => HargaProdukResource::collection($this->whenLoaded('harga')),
        ];
    }
}
