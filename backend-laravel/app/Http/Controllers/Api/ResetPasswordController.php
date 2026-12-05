<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Models\User;
use App\Providers\AppServiceProvider;
use App\Services\FonnteService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class ResetPasswordController extends Controller
{
    // Link reset dikirim lewat WhatsApp (Fonnte) ke nomor yang dipakai saat daftar, bukan lewat email.
    public function kirimLink(Request $request, FonnteService $fonnte): JsonResponse
    {
        $data = $request->validate(['nomor_telepon' => ['required', 'string', 'max:20']], [], ['nomor_telepon' => 'nomor WhatsApp']);

        $user = $this->cariLewatNomor($data['nomor_telepon']);
        $broker = Password::broker();

        // Satu link per menit per akun, supaya tombol tidak dipakai untuk membanjiri WhatsApp orang.
        if ($user && $user->status === 'active' && ! $broker->getRepository()->recentlyCreatedToken($user)) {
            $menit = config('auth.passwords.users.expire');
            $fonnte->kirim($user->nomor_telepon, implode("\n", [
                "Halo Kak {$user->nama},",
                '',
                'Ini link untuk membuat password baru akun PAS Production:',
                AppServiceProvider::urlResetPassword($user, $broker->createToken($user)),
                '',
                "Link berlaku {$menit} menit. Kalau kamu tidak meminta reset password, abaikan pesan ini.",
            ]), null, $user->id);
        }

        // Jawaban sama untuk nomor terdaftar maupun tidak, supaya daftar akun tidak bisa ditebak.
        return response()->json([
            'message' => 'Kalau nomor itu terdaftar, link reset password sudah dikirim ke WhatsApp-nya.',
        ]);
    }

    // Nomor bisa tersimpan dengan awalan 08, 628, atau +628; semuanya dianggap sama.
    private function cariLewatNomor(string $nomor): ?User
    {
        $baku = FonnteService::formatNomor($nomor);
        if (strlen($baku) < 9) {
            return null;
        }

        $lokal = '0'.substr($baku, 2);

        return User::whereIn('nomor_telepon', [$baku, '+'.$baku, $lokal])->first();
    }

    public function reset(ResetPasswordRequest $request): JsonResponse
    {
        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                $user->forceFill(['password' => $password])->save();
                $user->tokens()->delete();
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages(['email' => __($status)]);
        }

        return response()->json(['message' => 'Password sudah diganti. Silakan masuk pakai password baru.']);
    }
}
