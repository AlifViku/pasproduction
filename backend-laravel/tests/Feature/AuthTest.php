<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    private array $dataDaftar = [
        'nama' => 'Rina Pelanggan',
        'email' => 'rina@contoh.test',
        'password' => 'rahasia123',
        'password_confirmation' => 'rahasia123',
        'nomor_telepon' => '081234567890',
        'alamat' => 'Jl. Dipati Ukur, Bandung',
    ];

    public function test_register_membuat_akun_customer_dan_mengembalikan_token(): void
    {
        $res = $this->postJson('/api/auth/register', $this->dataDaftar + ['role' => 'admin']);

        $res->assertCreated()
            ->assertJsonPath('user.role', 'customer')
            ->assertJsonPath('user.email', 'rina@contoh.test')
            ->assertJsonMissingPath('user.password');
        $this->assertNotEmpty($res->json('token'));
        $this->assertSame('customer', User::firstWhere('email', 'rina@contoh.test')->role);
    }

    public function test_register_menolak_email_dobel_dan_nomor_tidak_valid_dengan_pesan_indonesia(): void
    {
        User::factory()->create(['email' => 'rina@contoh.test']);

        $this->postJson('/api/auth/register', ['nomor_telepon' => '12345'] + $this->dataDaftar)
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'Email ini sudah dipakai.')
            ->assertJsonPath('errors.nomor_telepon.0', 'Nomor WhatsApp harus diawali 08, 628, atau +628.');
    }

    public function test_login_berhasil_dan_me_mengembalikan_profil(): void
    {
        User::factory()->create(['email' => 'rina@contoh.test', 'password' => 'rahasia123']);

        $token = $this->postJson('/api/auth/login', ['email' => 'rina@contoh.test', 'password' => 'rahasia123'])
            ->assertOk()
            ->json('token');

        $this->withToken($token)->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'rina@contoh.test');
    }

    public function test_login_gagal_dengan_password_salah(): void
    {
        User::factory()->create(['email' => 'rina@contoh.test', 'password' => 'rahasia123']);

        $this->postJson('/api/auth/login', ['email' => 'rina@contoh.test', 'password' => 'salah'])
            ->assertUnprocessable()
            ->assertJsonPath('errors.email.0', 'Email atau password salah.');
    }

    public function test_akun_nonaktif_tidak_bisa_login(): void
    {
        User::factory()->create(['email' => 'rina@contoh.test', 'password' => 'rahasia123', 'status' => 'inactive']);

        $this->postJson('/api/auth/login', ['email' => 'rina@contoh.test', 'password' => 'rahasia123'])
            ->assertForbidden();
    }

    public function test_token_ditolak_setelah_akun_dinonaktifkan(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('spa')->plainTextToken;

        $user->update(['status' => 'inactive']);

        $this->withToken($token)->getJson('/api/auth/me')->assertForbidden();
        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_logout_mencabut_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('spa')->plainTextToken;

        $this->withToken($token)->postJson('/api/auth/logout')->assertOk();

        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_tanpa_token_dapat_401_dengan_pesan_indonesia(): void
    {
        $this->getJson('/api/auth/me')
            ->assertUnauthorized()
            ->assertJsonPath('message', 'Sesi kamu sudah habis. Silakan masuk lagi.');
    }
}
