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

    // ?status=draf untuk riwayat draft (terbaru diubah dulu), ?status=final untuk pilihan di form pesanan.
    public function index(Request $request): AnonymousResourceCollection
    {
        $request->validate(['status' => ['nullable', 'in:draf,final']]);

        return DesainResource::collection(
            $request->user()->desain()
                ->when($request->status, fn ($q, $status) => $q->where('status', $status))
                ->latest('updated_at')
                ->get()
        );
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
        $this->pastikanBisaDiubah($desain);

        return new DesainResource($this->service->simpan($desain, $request));
    }

    public function destroy(Request $request, Desain3D $desain): JsonResponse
    {
        $this->pastikanPemilik($request, $desain);
        $this->pastikanBisaDiubah($desain);
        $this->service->hapus($desain);

        return response()->json(['message' => 'Draft dihapus.']);
    }

    private function pastikanBisaDiubah(Desain3D $desain): void
    {
        abort_if($desain->terkunci(), 409, 'Desain ini sudah dipakai pesanan dan tidak bisa diubah. Buat desain baru.');
    }

    private function pastikanPemilik(Request $request, Desain3D $desain): void
    {
        abort_unless($desain->pelanggan_id === $request->user()->id, 404, 'Desain tidak ditemukan.');
    }
}
