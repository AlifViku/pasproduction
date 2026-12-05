<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\DesainResource;
use App\Models\Desain3D;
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
}
