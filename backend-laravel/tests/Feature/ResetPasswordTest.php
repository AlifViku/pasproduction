<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Password;
use Tests\TestCase;

class ResetPasswordTest extends TestCase
{
    use BantuanTes, RefreshDatabase;

    public function test_link_reset_dikirim_lewat_whatsapp_ke_nomor_terdaftar(): void
    {
        $this->aktifkanFonnte();
        Http::fake(['api.fonnte.com/*' => Http::response(['status' => true])]);
        User::factory()->create(['email' => 'rina@contoh.test', 'nomor_telepon' => '081234567890']);

        // Nomor boleh ditulis dengan awalan lain dari yang tersimpan.
        $this->postJson('/api/auth/lupa-password', ['nomor_telepon' => '+62 812-3456-7890'])->assertOk();

        Http::assertSent(fn ($r) => $r['target'] === '6281234567890'
            && str_contains($r['message'], config('app.frontend_url').'/reset-password?token='));
    }

    public function test_nomor_tidak_terdaftar_dapat_jawaban_yang_sama(): void
    {
        $this->aktifkanFonnte();
        Http::fake();

        $this->postJson('/api/auth/lupa-password', ['nomor_telepon' => '089999000111'])
            ->assertOk()
            ->assertJsonPath('message', 'Kalau nomor itu terdaftar, link reset password sudah dikirim ke WhatsApp-nya.');

        Http::assertNothingSent();
    }

    public function test_reset_dengan_token_valid_mengganti_password_dan_mencabut_token_lama(): void
    {
        $user = User::factory()->create(['email' => 'rina@contoh.test', 'password' => 'lama12345']);
        $user->createToken('spa');
        $token = Password::broker()->createToken($user);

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
