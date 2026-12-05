<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

class GantiPasswordRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'password_lama' => ['required', 'current_password:sanctum'],
            'password' => ['required', 'confirmed', 'different:password_lama', Password::min(8)],
        ];
    }

    public function messages(): array
    {
        return [
            'password_lama.current_password' => 'Password lama tidak cocok.',
            'password.different' => 'Password baru harus beda dari password lama.',
        ];
    }
}
