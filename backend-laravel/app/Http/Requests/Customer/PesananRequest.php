<?php

namespace App\Http\Requests\Customer;

use App\Http\Requests\Auth\RegisterRequest;
use App\Models\DetailPesanan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PesananRequest extends FormRequest
{
    public function rules(): array
    {
        $custom = 'required_if:items.*.tipe_ukuran,custom';

        return [
            'produk_id' => ['required', 'integer', 'exists:produk,id'],
            'desain_id' => ['nullable', 'integer', Rule::exists('desain_3d', 'id')->where('pelanggan_id', $this->user()->id)],
            'jenis_bahan' => ['required', 'string', 'max:100'],
            'jenis_sablon' => ['required', 'string', 'max:100'],
            'nomor_whatsapp' => ['nullable', 'string', 'regex:'.RegisterRequest::POLA_TELEPON],
            'catatan' => ['nullable', 'string', 'max:1000'],
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.tipe_ukuran' => ['required', 'in:standard,custom'],
            'items.*.ukuran' => ['required_if:items.*.tipe_ukuran,standard', 'nullable', Rule::in(DetailPesanan::UKURAN)],
            'items.*.panjang_badan' => [$custom, 'nullable', 'numeric', 'between:30,150'],
            'items.*.lebar_dada' => [$custom, 'nullable', 'numeric', 'between:20,120'],
            'items.*.panjang_lengan' => [$custom, 'nullable', 'numeric', 'between:5,90'],
            'items.*.lebar_bahu' => [$custom, 'nullable', 'numeric', 'between:20,100'],
            'items.*.kuantitas' => ['required', 'integer', 'min:1', 'max:10000'],
        ];
    }

    public function attributes(): array
    {
        return [
            'produk_id' => 'produk',
            'desain_id' => 'desain',
            'jenis_bahan' => 'bahan',
            'jenis_sablon' => 'sablon',
            'nomor_whatsapp' => 'nomor WhatsApp',
            'items' => 'rincian ukuran',
            'items.*.ukuran' => 'ukuran',
            'items.*.panjang_badan' => 'panjang badan',
            'items.*.lebar_dada' => 'lebar dada',
            'items.*.panjang_lengan' => 'panjang lengan',
            'items.*.lebar_bahu' => 'lebar bahu',
            'items.*.kuantitas' => 'jumlah',
        ];
    }

    public function messages(): array
    {
        return [
            'nomor_whatsapp.regex' => 'Nomor WhatsApp harus diawali 08, 628, atau +628.',
            'required_if' => ':Attribute wajib diisi.',
        ];
    }
}
