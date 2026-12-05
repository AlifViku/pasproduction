<?php

namespace App\Http\Requests\Customer;

use App\Models\Desain3D;
use Illuminate\Foundation\Http\FormRequest;

class DesainRequest extends FormRequest
{
    protected function prepareForValidation(): void
    {
        // Multipart mengirim objek sebagai string JSON.
        foreach (['posisi_decal', 'konfigurasi'] as $kolom) {
            if (is_string($this->input($kolom))) {
                $this->merge([$kolom => json_decode($this->input($kolom), true)]);
            }
        }
    }

    public function rules(): array
    {
        $wajib = $this->route('desain') ? 'sometimes' : 'required';
        $file = ['nullable', 'file', 'mimes:png,jpg,jpeg,webp', 'max:5120'];

        return [
            'warna_dasar' => [$wajib, 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'tipe_lengan' => ['sometimes', 'in:short,long'],
            'status' => ['sometimes', 'in:draf,final'],
            'nama' => ['nullable', 'string', 'max:60'],
            ...collect(Desain3D::KOLOM_FILE)->mapWithKeys(fn ($k) => [$k => $file, "hapus_{$k}" => ['sometimes', 'boolean']])->all(),
            'posisi_decal' => ['nullable', 'array', 'size:3'],
            'posisi_decal.*' => ['numeric'],
            'rotasi_decal' => ['nullable', 'numeric'],
            'skala_logo' => ['nullable', 'numeric', 'min:0'],
            'teks_kustom' => ['nullable', 'string', 'max:100'],
            'warna_teks' => ['nullable', 'string', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'konfigurasi' => ['nullable', 'array'],
        ];
    }

    public function attributes(): array
    {
        return [
            'warna_dasar' => 'warna kaos',
            'file_logo' => 'logo',
            'pola_depan' => 'pola depan',
            'pola_belakang' => 'pola belakang',
            'desain_penuh_depan' => 'desain depan',
            'desain_penuh_belakang' => 'desain belakang',
            'pratinjau' => 'pratinjau',
            'nama' => 'nama draft',
            'teks_kustom' => 'teks',
            'warna_teks' => 'warna teks',
        ];
    }
}
