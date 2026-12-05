<?php

namespace Tests\Feature;

use App\Models\PengaturanSistem;
use App\Models\Pesanan;
use App\Models\Produk;
use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;

trait BantuanTes
{
    protected Produk $pendek;
    protected Produk $panjang;

    protected function siapkanKatalog(): void
    {
        $this->seed();
        $this->pendek = Produk::where('tipe_lengan', 'short')->firstOrFail();
        $this->panjang = Produk::where('tipe_lengan', 'long')->firstOrFail();
        Http::fake(['api.fonnte.com/send' => Http::response(['status' => true])]);
    }

    protected function pelanggan(array $atribut = []): User
    {
        return User::factory()->create($atribut);
    }

    protected function admin(): User
    {
        return User::where('role', 'admin')->firstOrFail();
    }

    // Guard menyimpan user dari request sebelumnya dalam satu tes; reset supaya token baru benar-benar dipakai.
    protected function sebagai(User $user): static
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($user->createToken('spa')->plainTextToken);
    }

    protected function dataPesanan(array $ubah = []): array
    {
        return array_merge([
            'produk_id' => $this->pendek->id,
            'jenis_bahan' => 'Combed Kenari 30s',
            'jenis_sablon' => 'Sablon Plastisol',
            'nomor_whatsapp' => '081234567890',
            'items' => [['tipe_ukuran' => 'standard', 'ukuran' => 'M', 'kuantitas' => 12]],
        ], $ubah);
    }

    protected function buatPesanan(User $pelanggan, array $ubah = []): Pesanan
    {
        $id = $this->sebagai($pelanggan)->postJson('/api/pesanan', $this->dataPesanan($ubah))->assertCreated()->json('data.id');

        return Pesanan::findOrFail($id);
    }

    // PNG 1x1 asli; UploadedFile::fake()->image() butuh ekstensi GD yang tidak aktif di PHP XAMPP.
    protected function gambar(string $nama = 'gambar.png'): UploadedFile
    {
        return UploadedFile::fake()->createWithContent($nama, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='));
    }

    protected function aktifkanFonnte(): void
    {
        PengaturanSistem::aktif()->update(['fonnte_token' => 'token-tes', 'admin_whatsapp_phone' => '089999999999']);
    }
}
