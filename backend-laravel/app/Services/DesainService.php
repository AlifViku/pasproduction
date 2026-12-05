<?php

namespace App\Services;

use App\Http\Requests\Customer\DesainRequest;
use App\Models\Desain3D;
use Illuminate\Support\Facades\Storage;

class DesainService
{
    public function simpan(Desain3D $desain, DesainRequest $request): Desain3D
    {
        $kolomHapus = array_map(fn ($k) => "hapus_{$k}", Desain3D::KOLOM_FILE);
        $desain->fill(collect($request->validated())->except([...Desain3D::KOLOM_FILE, ...$kolomHapus])->all());

        foreach (Desain3D::KOLOM_FILE as $kolom) {
            $ganti = $request->hasFile($kolom) || $request->boolean("hapus_{$kolom}");

            if ($ganti && $desain->{$kolom}) {
                Storage::disk('public')->delete($desain->{$kolom});
                $desain->{$kolom} = null;
            }
            if ($request->hasFile($kolom)) {
                $desain->{$kolom} = $request->file($kolom)->store("desain/{$desain->pelanggan_id}", 'public');
            }
        }

        $desain->save();

        return $desain;
    }

    public function hapus(Desain3D $desain): void
    {
        foreach (Desain3D::KOLOM_FILE as $kolom) {
            if ($desain->{$kolom}) {
                Storage::disk('public')->delete($desain->{$kolom});
            }
        }
        $desain->delete();
    }
}
