<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Bahan;
use App\Models\HargaProduk;
use App\Models\Sablon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

// Daftar bahan dan sablon untuk dipilih saat membuat kombinasi harga.
// {jenis} pada rute selalu "bahan" atau "sablon".
class BahanSablonController extends Controller
{
    private const MODEL = ['bahan' => Bahan::class, 'sablon' => Sablon::class];

    private const KOLOM_HARGA = ['bahan' => 'jenis_bahan', 'sablon' => 'jenis_sablon'];

    public function index(): JsonResponse
    {
        return response()->json([
            'bahan' => Bahan::orderBy('nama')->get(['id', 'nama']),
            'sablon' => Sablon::orderBy('nama')->get(['id', 'nama']),
        ]);
    }

    public function simpan(Request $request, string $jenis): JsonResponse
    {
        $model = self::MODEL[$jenis];
        $data = $request->validate([
            'nama' => ['required', 'string', 'max:100', Rule::unique((new $model)->getTable(), 'nama')],
        ], ['nama.unique' => ucfirst($jenis).' ini sudah ada.'], ['nama' => "nama {$jenis}"]);

        $baru = $model::create(['nama' => trim($data['nama'])]);

        return response()->json(['data' => $baru->only('id', 'nama')], 201);
    }

    public function hapus(string $jenis, int $id): JsonResponse
    {
        $item = self::MODEL[$jenis]::findOrFail($id);

        if (HargaProduk::where(self::KOLOM_HARGA[$jenis], $item->nama)->exists()) {
            throw ValidationException::withMessages(['nama' => "{$item->nama} masih dipakai di daftar harga. Hapus kombinasinya dulu."]);
        }

        $item->delete();

        return response()->json(['message' => ucfirst($jenis).' dihapus.']);
    }
}
