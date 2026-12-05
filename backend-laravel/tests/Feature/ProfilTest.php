<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProfilTest extends TestCase
{
    use RefreshDatabase;

    public function test_update_profil_menyimpan_data_baru(): void
    {
        $user = User::factory()->create();

        $this->withToken($user->createToken('spa')->plainTextToken)
            ->putJson('/api/profil', ['nama' => 'Nama Baru', 'alamat' => 'Jl. Baru No. 2', 'role' => 'admin'])
            ->assertOk()
            ->assertJsonPath('data.nama', 'Nama Baru')
            ->assertJsonPath('data.role', 'customer');

        $this->assertSame('Jl. Baru No. 2', $user->fresh()->alamat);
    }

    public function test_update_email_ke_email_orang_lain_ditolak(): void
    {
        User::factory()->create(['email' => 'dipakai@contoh.test']);
        $user = User::factory()->create();

        $this->withToken($user->createToken('spa')->plainTextToken)
            ->putJson('/api/profil', ['email' => 'dipakai@contoh.test'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('email');
    }

    public function test_ganti_password_butuh_password_lama_yang_benar(): void
    {
        $user = User::factory()->create(['password' => 'lama12345']);

        $this->withToken($user->createToken('spa')->plainTextToken)
            ->putJson('/api/profil/password', [
                'password_lama' => 'salah',
                'password' => 'baru12345',
                'password_confirmation' => 'baru12345',
            ])
            ->assertUnprocessable()
            ->assertJsonPath('errors.password_lama.0', 'Password lama tidak cocok.');
    }

    public function test_ganti_password_mencabut_token_perangkat_lain(): void
    {
        $user = User::factory()->create(['password' => 'lama12345']);
        $user->createToken('hp-lain');
        $token = $user->createToken('spa')->plainTextToken;

        $this->withToken($token)
            ->putJson('/api/profil/password', [
                'password_lama' => 'lama12345',
                'password' => 'baru12345',
                'password_confirmation' => 'baru12345',
            ])
            ->assertOk();

        $this->assertSame(1, $user->tokens()->count());
        $this->postJson('/api/auth/login', ['email' => $user->email, 'password' => 'baru12345'])->assertOk();
    }
}
