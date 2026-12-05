<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class RegisterRequest extends FormRequest
{
    public const POLA_TELEPON = '/^(\+62|62|0)8[0-9]{7,12}$/';

    public function rules(): array
    {
        return [
            'nama' => ['required', 'string', 'max:100'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', Password::min(8)],
            'nomor_telepon' => ['required', 'string', 'regex:'.self::POLA_TELEPON],
            'alamat' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'nomor_telepon.regex' => 'Nomor WhatsApp harus diawali 08, 628, atau +628.',
        ];
    }
}
