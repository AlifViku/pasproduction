<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PelangganController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $pelanggan = User::where('role', User::ROLE_CUSTOMER)
            ->withCount('pesanan')
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->query('cari'), fn ($q, $cari) => $q->where(fn ($q) => $q
                ->where('nama', 'like', "%{$cari}%")
                ->orWhere('email', 'like', "%{$cari}%")
                ->orWhere('nomor_telepon', 'like', "%{$cari}%")))
            ->orderBy('nama')
            ->paginate($request->integer('per_halaman', 20));

        return response()->json([
            'data' => $pelanggan->map(fn (User $u) => (new UserResource($u))->resolve() + ['jumlah_pesanan' => $u->pesanan_count]),
            'meta' => ['halaman' => $pelanggan->currentPage(), 'total' => $pelanggan->total(), 'halaman_terakhir' => $pelanggan->lastPage()],
        ]);
    }

    public function updateStatus(Request $request, User $pelanggan): UserResource
    {
        abort_unless($pelanggan->role === User::ROLE_CUSTOMER, 404, 'Pelanggan tidak ditemukan.');
        $data = $request->validate(['status' => ['required', 'in:active,inactive']]);

        $pelanggan->update($data);
        if ($data['status'] === 'inactive') {
            $pelanggan->tokens()->delete();
        }

        return new UserResource($pelanggan);
    }
}
