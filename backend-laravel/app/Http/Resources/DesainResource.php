<?php

namespace App\Http\Resources;

use App\Models\Desain3D;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class DesainResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $url = fn (?string $path) => $path ? Storage::disk('public')->url($path) : null;

        return [
            'id' => $this->id,
            'pelanggan_id' => $this->pelanggan_id,
            'pelanggan' => new UserResource($this->whenLoaded('pelanggan')),
            'status' => $this->status,
            'nama' => $this->nama,
            'warna_dasar' => $this->warna_dasar,
            'tipe_lengan' => $this->tipe_lengan,
            ...collect(Desain3D::KOLOM_FILE)->mapWithKeys(fn ($kolom) => [$kolom => $url($this->{$kolom})])->all(),
            'posisi_decal' => $this->posisi_decal,
            'rotasi_decal' => $this->rotasi_decal,
            'skala_logo' => $this->skala_logo,
            'teks_kustom' => $this->teks_kustom,
            'warna_teks' => $this->warna_teks,
            'konfigurasi' => $this->konfigurasi ?? (object) [],
            'dibuat_pada' => $this->created_at?->toIso8601String(),
            'diubah_pada' => $this->updated_at?->toIso8601String(),
        ];
    }
}
