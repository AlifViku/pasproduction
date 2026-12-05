<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\HargaProduk;
use App\Models\Produk;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

// Satu kombinasi = satu bahan + satu sablon, berisi beberapa rentang jumlah dengan harga per model kaos.
// Disimpan utuh dalam satu transaksi supaya tidak pernah ada kombinasi yang setengah tersimpan.
class KombinasiHargaController extends Controller
{
    public function simpan(Request $request): JsonResponse
    {
        $data = $request->validate([
            'lama' => ['nullable', 'array'],
            'lama.jenis_bahan' => ['required_with:lama', 'string'],
            'lama.jenis_sablon' => ['required_with:lama', 'string'],
            // Bahan dan sablon dipilih dari daftar yang dikelola admin, jadi tidak ada salah ketik.
            'jenis_bahan' => ['required', 'string', 'exists:bahan,nama'],
            'jenis_sablon' => ['required', 'string', 'exists:sablon,nama'],
            'tier' => ['required', 'array', 'min:1'],
            'tier.*.min_kuantitas' => ['required', 'integer', 'min:1'],
            'tier.*.maks_kuantitas' => ['nullable', 'integer'],
            'tier.*.harga' => ['required', 'array'],
            'tier.*.harga.*' => ['nullable', 'numeric', 'min:1000'],
        ], [], [
            'jenis_bahan' => 'bahan',
            'jenis_sablon' => 'sablon',
            'tier' => 'rentang jumlah',
            'tier.*.min_kuantitas' => 'jumlah minimal',
            'tier.*.harga.*' => 'harga',
        ]);

        $bahan = trim($data['jenis_bahan']);
        $sablon = trim($data['jenis_sablon']);
        $tier = $this->periksaRentang($data['tier']);

        $lama = $data['lama'] ?? null;
        $gantiNama = ! $lama || $lama['jenis_bahan'] !== $bahan || $lama['jenis_sablon'] !== $sablon;
        if ($gantiNama && $this->kueri($bahan, $sablon)->exists()) {
            throw ValidationException::withMessages(['jenis_sablon' => "Kombinasi {$bahan} + {$sablon} sudah ada. Ubah dari kartunya."]);
        }

        $produkAda = Produk::pluck('id')->all();
        $baris = [];
        foreach ($tier as $t) {
            foreach ($t['harga'] as $produkId => $harga) {
                if (! in_array((int) $produkId, $produkAda, true)) {
                    throw ValidationException::withMessages(['tier' => 'Model kaos tidak dikenal.']);
                }
                if ($harga !== null && $harga !== '') {
                    $baris[] = [
                        'produk_id' => (int) $produkId,
                        'jenis_bahan' => $bahan,
                        'jenis_sablon' => $sablon,
                        'min_kuantitas' => (int) $t['min_kuantitas'],
                        'maks_kuantitas' => $t['maks_kuantitas'] ?? null,
                        'harga_satuan' => $harga,
                    ];
                }
            }
        }
        if ($baris === []) {
            throw ValidationException::withMessages(['tier' => 'Isi minimal satu harga.']);
        }

        DB::transaction(function () use ($lama, $baris) {
            if ($lama) {
                $this->kueri($lama['jenis_bahan'], $lama['jenis_sablon'])->delete();
            }
            foreach ($baris as $b) {
                HargaProduk::create($b);
            }
        });

        return response()->json(['message' => 'Harga tersimpan.']);
    }

    public function hapus(Request $request): JsonResponse
    {
        $data = $request->validate(['jenis_bahan' => ['required', 'string'], 'jenis_sablon' => ['required', 'string']]);
        $this->kueri($data['jenis_bahan'], $data['jenis_sablon'])->delete();

        return response()->json(['message' => 'Kombinasi dihapus.']);
    }

    // Rentang diurutkan, tidak boleh bertabrakan, dan hanya rentang terakhir yang boleh tanpa batas atas.
    private function periksaRentang(array $tier): array
    {
        usort($tier, fn ($a, $b) => $a['min_kuantitas'] <=> $b['min_kuantitas']);

        foreach ($tier as $i => $t) {
            $maks = $t['maks_kuantitas'] ?? null;
            if ($maks !== null && $maks < $t['min_kuantitas']) {
                throw ValidationException::withMessages(['tier' => "Rentang {$t['min_kuantitas']} sampai {$maks} pcs terbalik."]);
            }
            $berikut = $tier[$i + 1] ?? null;
            if ($berikut && ($maks === null || $maks >= $berikut['min_kuantitas'])) {
                throw ValidationException::withMessages(['tier' => 'Ada rentang jumlah yang bertabrakan. Pastikan rentangnya berurutan tanpa tumpang tindih.']);
            }
        }

        return $tier;
    }

    private function kueri(string $bahan, string $sablon)
    {
        return HargaProduk::where('jenis_bahan', $bahan)->where('jenis_sablon', $sablon);
    }
}
