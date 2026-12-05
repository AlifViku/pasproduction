<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\GantiPasswordRequest;
use App\Http\Requests\Auth\UpdateProfilRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\JsonResponse;

class ProfilController extends Controller
{
    public function update(UpdateProfilRequest $request): UserResource
    {
        $user = $request->user();
        $user->update($request->validated());

        return new UserResource($user);
    }

    public function gantiPassword(GantiPasswordRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->update(['password' => $request->string('password')]);

        // Sesi di perangkat lain ikut keluar; token yang sedang dipakai tetap hidup.
        $user->tokens()->whereKeyNot($user->currentAccessToken()->getKey())->delete();

        return response()->json(['message' => 'Password berhasil diganti.']);
    }
}
