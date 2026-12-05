<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\LaporanKeuanganService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KeuanganController extends Controller
{
    public function index(Request $request, LaporanKeuanganService $laporan): JsonResponse
    {
        $data = $request->validate([
            'dari' => ['nullable', 'date'],
            'sampai' => ['nullable', 'date', 'after_or_equal:dari'],
        ]);

        return response()->json($laporan->ringkasan($data['dari'] ?? null, $data['sampai'] ?? null));
    }
}
