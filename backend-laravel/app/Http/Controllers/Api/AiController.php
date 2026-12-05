<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\GeminiService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

class AiController extends Controller
{
    public function gemini(Request $request, GeminiService $gemini): JsonResponse
    {
        $data = $request->validate([
            'prompt' => ['required', 'string', 'max:8000'],
            'gambar' => ['nullable', 'string', 'max:10000000'],
            'json' => ['sometimes', 'boolean'],
        ]);

        try {
            return response()->json($gemini->generate($data['prompt'], $data['gambar'] ?? null, (bool) ($data['json'] ?? false)));
        } catch (RuntimeException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }
    }
}
