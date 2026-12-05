<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\HargaProdukResource;
use App\Http\Resources\ProdukResource;
use App\Models\HargaProduk;
use App\Models\Produk;
use App\Services\HargaService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\ValidationException;

class ProdukController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return ProdukResource::collection(Produk::with('harga')->orderBy('id')->get());
    }

    public function update(Request $request, Produk $produk): ProdukResource
    {
        $produk->update($request->validate([
            'nama_produk' => ['sometimes', 'required', 'string', 'max:100'],
            'model' => ['sometimes', 'required', 'string', 'max:50'],
        ]));

        return new ProdukResource($produk->load('harga'));
    }

    public function simpanHarga(Request $request, HargaService $service): JsonResponse
    {
        $harga = new HargaProduk($this->validasiHarga($request));
        $this->tolakJikaTumpang($harga, $service);
        $harga->save();

        return (new HargaProdukResource($harga))->response()->setStatusCode(201);
    }

    public function ubahHarga(Request $request, HargaProduk $harga, HargaService $service): HargaProdukResource
    {
        $harga->fill($this->validasiHarga($request));
        $this->tolakJikaTumpang($harga, $service, $harga->id);
        $harga->save();

        return new HargaProdukResource($harga);
    }

    public function hapusHarga(HargaProduk $harga): JsonResponse
    {
        $harga->delete();

        return response()->json(['message' => 'Baris harga dihapus.']);
    }

    private function validasiHarga(Request $request): array
    {
        return $request->validate([
            'produk_id' => ['required', 'integer', 'exists:produk,id'],
            'jenis_bahan' => ['required', 'string', 'max:100'],
            'jenis_sablon' => ['required', 'string', 'max:100'],
            'min_kuantitas' => ['required', 'integer', 'min:1'],
            'maks_kuantitas' => ['nullable', 'integer', 'gte:min_kuantitas'],
            'harga_satuan' => ['required', 'numeric', 'min:1000'],
        ], [], [
            'min_kuantitas' => 'jumlah minimal',
            'maks_kuantitas' => 'jumlah maksimal',
            'harga_satuan' => 'harga satuan',
            'jenis_bahan' => 'bahan',
            'jenis_sablon' => 'sablon',
        ]);
    }

    private function tolakJikaTumpang(HargaProduk $harga, HargaService $service, ?int $abaikanId = null): void
    {
        if ($service->rentangTumpang($harga, $abaikanId)) {
            throw ValidationException::withMessages([
                'min_kuantitas' => 'Rentang jumlah ini bertabrakan dengan tier lain untuk bahan dan sablon yang sama.',
            ]);
        }
    }
}
