<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Route;
use Tests\TestCase;

class AksesRoleTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Route::middleware(['api', 'auth:sanctum', 'aktif', 'role:admin'])->get('/api/_tes/admin', fn () => ['ok' => true]);
        Route::middleware(['api', 'auth:sanctum', 'aktif', 'role:customer'])->get('/api/_tes/customer', fn () => ['ok' => true]);
    }

    public function test_admin_bisa_buka_route_admin_tapi_tidak_route_customer(): void
    {
        $token = User::factory()->admin()->create()->createToken('spa')->plainTextToken;

        $this->withToken($token)->getJson('/api/_tes/admin')->assertOk();
        $this->withToken($token)->getJson('/api/_tes/customer')->assertForbidden();
    }

    public function test_customer_ditolak_di_route_admin(): void
    {
        $token = User::factory()->create()->createToken('spa')->plainTextToken;

        $this->withToken($token)->getJson('/api/_tes/admin')
            ->assertForbidden()
            ->assertJsonPath('message', 'Kamu tidak punya akses ke halaman ini.');
        $this->withToken($token)->getJson('/api/_tes/customer')->assertOk();
    }
}
