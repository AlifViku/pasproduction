<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\DesainRequest;
use App\Http\Resources\DesainResource;
use App\Models\Desain3D;
use App\Services\DesainService;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class DesainController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        // Draft masih milik pribadi pelanggan, jadi admin hanya melihat desain final.
        return DesainResource::collection(
            Desain3D::with('pelanggan')->where('status', Desain3D::STATUS_FINAL)->latest()->paginate($request->integer('per_halaman', 24))
        );
    }

    public function show(Desain3D $desain): DesainResource
    {
        return new DesainResource($desain->load('pelanggan'));
    }

    // Revisi admin ditandai di konfigurasi supaya pelanggan tahu desainnya sudah disesuaikan.
    public function update(DesainRequest $request, Desain3D $desain, DesainService $service): DesainResource
    {
        $service->simpan($desain, $request);
        $desain->update(['konfigurasi' => [...($desain->konfigurasi ?? []), 'diedit_admin' => true, 'diedit_pada' => now()->toIso8601String()]]);

        return new DesainResource($desain->load('pelanggan'));
    }
}
