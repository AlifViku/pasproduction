<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Customer\DesainRequest;
use App\Http\Resources\DesainResource;
use App\Models\Desain3D;
use App\Services\DesainService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class DesainController extends Controller
{
    public function __construct(private DesainService $service) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        return DesainResource::collection($request->user()->desain()->latest()->get());
    }

    public function store(DesainRequest $request): JsonResponse
    {
        $desain = $this->service->simpan(new Desain3D(['pelanggan_id' => $request->user()->id]), $request);

        return (new DesainResource($desain))->response()->setStatusCode(201);
    }

    public function show(Request $request, Desain3D $desain): DesainResource
    {
        $this->pastikanPemilik($request, $desain);

        return new DesainResource($desain);
    }

    public function update(DesainRequest $request, Desain3D $desain): DesainResource
    {
        $this->pastikanPemilik($request, $desain);

        return new DesainResource($this->service->simpan($desain, $request));
    }

    private function pastikanPemilik(Request $request, Desain3D $desain): void
    {
        abort_unless($desain->pelanggan_id === $request->user()->id, 404, 'Desain tidak ditemukan.');
    }
}
