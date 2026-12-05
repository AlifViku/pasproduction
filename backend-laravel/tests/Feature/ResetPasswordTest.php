<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class ResetPasswordTest extends TestCase
{
    use RefreshDatabase;

    public function test_link_reset_dikirim_dan_mengarah_ke_frontend(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'rina@contoh.test']);

        $this->postJson('/api/auth/lupa-password', ['email' => 'rina@contoh.test'])->assertOk();

        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notif) use ($user) {
            $mail = $notif->toMail($user);

            return str_starts_with($mail->actionUrl, config('app.frontend_url').'/reset-password?token=')
                && $mail->subject === 'Reset password akun PAS Production';
        });
    }

    public function test_email_tidak_terdaftar_dapat_jawaban_yang_sama(): void
    {
        Notification::fake();

        $this->postJson('/api/auth/lupa-password', ['email' => 'nggakada@contoh.test'])
            ->assertOk()
            ->assertJsonPath('message', 'Kalau email itu terdaftar, link reset password sudah dikirim. Cek kotak masuk atau folder spam.');

        Notification::assertNothingSent();
    }

    public function test_reset_dengan_token_valid_mengganti_password_dan_mencabut_token_lama(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'rina@contoh.test', 'password' => 'lama12345']);
        $user->createToken('spa');

        $this->postJson('/api/auth/lupa-password', ['email' => 'rina@contoh.test']);

        $token = null;
        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notif) use (&$token) {
            $token = $notif->token;

            return true;
        });

        $this->postJson('/api/auth/reset-password', [
            'token' => $token,
            'email' => 'rina@contoh.test',
            'password' => 'baru12345',
            'password_confirmation' => 'baru12345',
        ])->assertOk();

        $this->assertSame(0, $user->tokens()->count());
        $this->postJson('/api/auth/login', ['email' => 'rina@contoh.test', 'password' => 'baru12345'])->assertOk();
    }

    public function test_reset_dengan_token_salah_ditolak(): void
    {
        User::factory()->create(['email' => 'rina@contoh.test']);

        $this->postJson('/api/auth/reset-password', [
            'token' => 'token-palsu',
            'email' => 'rina@contoh.test',
            'password' => 'baru12345',
            'password_confirmation' => 'baru12345',
        ])
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'Link reset password ini tidak valid atau sudah kedaluwarsa. Minta link baru.');
    }
}
