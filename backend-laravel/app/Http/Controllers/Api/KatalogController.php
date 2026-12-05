<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProdukResource;
use App\Models\DetailPesanan;
use App\Models\PengaturanSistem;
use App\Models\Pesanan;
use App\Models\Produk;
use Illuminate\Http\JsonResponse;

class KatalogController extends Controller
{
    // Hanya produk yang sudah punya harga yang ditampilkan, supaya pelanggan tidak memilih kombinasi tanpa harga.
    public function index(): JsonResponse
    {
        $produk = Produk::with('harga')->whereHas('harga')->orderBy('id')->get();

        return response()->json([
            'produk' => ProdukResource::collection($produk),
            'ukuran' => DetailPesanan::UKURAN,
            'min_kuantitas' => Pesanan::MIN_KUANTITAS,
            'status_pesanan' => Pesanan::STATUS,
            'whatsapp_admin' => PengaturanSistem::aktif()->admin_whatsapp_phone,
        ]);
    }
}
