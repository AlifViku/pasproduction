<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

// Token lama tetap ditolak kalau admin menonaktifkan akun setelah pengguna login.
class PastikanAkunAktif
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && ! $user->isActive()) {
            $user->currentAccessToken()?->delete();

            return response()->json(['message' => 'Akun ini sedang dinonaktifkan. Hubungi admin PAS Production.'], 403);
        }

        return $next($request);
    }
}
