# DESIGN.md: PAS Production

Arah desain untuk seluruh tampilan PAS Production (landing, akun, alur customer, panel admin).
Token-nya ada di `src/index.css`, komponen dasarnya di `src/components/dasar/`.

## Identitas

PAS Production adalah konveksi kaos sablon. Pelanggannya pesan kaos custom, mendesain di editor 3D, bayar, lalu memantau produksi.
Tampilannya harus terasa seperti meja kerja konveksi: kain, tinta sablon, jahitan, dan label ukuran. Tegas, jujur, tidak berhias.

- **Kepribadian:** lugas, rapi, praktis. Bicara seperti admin konveksi yang ramah, bukan seperti iklan.
- **Gaya visual:** latar terang dan teks gelap, dengan gradient ungu-indigo sebagai warna brand di titik penting.
- **Yang tidak ada:** glow, glassmorphism, tombol pil, angka atau testimoni karangan. Bulatan cahaya dan animasi berulang hanya ada di hero landing (lihat keputusan pemilik di bawah).

**Keputusan pemilik (5 Desember 2026):** gradient ungu-indigo dari tampilan awal dipakai lagi sebagai warna brand di seluruh aplikasi, menggantikan arah hitam putih penuh. Tombol pil dengan glow tidak dipakai.

**Keputusan pemilik berikutnya (hari yang sama):** hero landing memakai latar gelap seperti tampilan awal, dengan cahaya ungu, fuchsia, dan biru yang bergerak pelan (siklus 18 sampai 26 detik). Ini pengecualian yang disengaja dari aturan "tanpa bulatan cahaya dan animasi berulang", khusus untuk hero landing. Syaratnya: ada tombol "Jeda animasi", animasi berhenti di `prefers-reduced-motion`, dan semua teks di atasnya tetap lolos kontras. Dial hero jadi MOTION 3; bagian landing lainnya tetap MOTION 2.

**Hero dan navbar landing (permintaan pemilik):**
- Navbar di landing menempel transparan di atas hero gelap (teks putih). Setelah digulir 16px, navbar jadi `latar` 85% dengan `backdrop-blur`. Ini satu-satunya elemen kaca di aplikasi, alasannya supaya isi di bawahnya tetap terbaca saat menggulir. Di halaman lain navbar langsung solid.
- Judul hero masuk baris per baris (naik dari balik garis), lalu garis tumbuh dari kiri, kalimat, tombol, dan fakta menyusul. Semuanya sekali jalan dalam sekitar 1,3 detik.
- Gradient di "kami yang produksi." bergeser pelan bolak-balik (7 detik), ikut berhenti saat tombol "Jeda animasi" ditekan.
- Saat menggulir, isi tiap bagian muncul satu per satu dengan jeda 150ms.

## Design Read dan dial

- **Landing:** halaman pemasaran konveksi untuk calon pemesan kaos custom (komunitas, kantor, acara), gaya tipografis terang dengan aksen gradient ungu-indigo. Dial **ENERGY 2 / RHYTHM 3 / MOTION 2**.
- **Akun, alur customer, panel admin:** aplikasi kerja untuk customer dan admin konveksi, terang dan tenang, ungu hanya di aksi utama. Dial **ENERGY 1 / RHYTHM 1 / MOTION 1**.

Alasan: landing perlu menyapa dan setiap bagiannya punya isi berbeda, jadi komposisinya boleh bervariasi. Di dalam aplikasi orang sedang bekerja (mengisi pesanan, memajukan tahap produksi), jadi tampilannya harus bisa ditebak dan geraknya cuma hover.

## Warna

**Keputusan pemilik (5 Desember 2026, terbaru):** warna brand diganti dari ungu-indigo ke **biru**. Semua token `brand-*` di `src/index.css` sudah biru; kata "ungu" di bagian lain dokumen ini merujuk ke warna lama.

Netral tidak dihitung sebagai warna inti. Palet inti: ungu-indigo brand plus netral abu kebiruan; warna status hanya untuk status.

| Token | Hex | Dipakai untuk | Alasan |
|---|---|---|---|
| `brand` ke `brand-akhir` | `#2563EB` ke `#1E40AF` | gradient tombol utama, blok penutup landing (`.latar-brand`) | warna brand pilihan pemilik; teks putih 5,2:1 sampai 8,7:1 di sepanjang gradient |
| `#3B82F6` ke `brand-akhir` | | teks gradient (`.teks-brand`), hanya judul besar dan logo 20px tebal | biru terang brand; 3,5:1 di latar, cukup untuk teks besar saja |
| `brand-tua` | `#1D4ED8` | tautan, tombol bergaris, cincin fokus | 6,7:1 di putih, biru yang aman untuk teks kecil |
| `brand-muda` | `#EFF6FF` | hover tombol bergaris | tint tipis, teks `brand-tua` tetap 6,2:1 |
| `latar` | `#F8F8FA` | latar halaman | putih sedikit dingin supaya serasi dengan ungu |
| `permukaan` | `#FFFFFF` | panel, input, dialog | memisahkan area kerja dari latar tanpa perlu bayangan |
| `tinta` | `#0F172A` | teks utama | slate sangat gelap, kontras tinggi dan serasi dengan ungu |
| `tinta-lembut` | `#475569` | teks sekunder | kontras 7:1, masih jelas terbaca |
| `tinta-redup` | `#5B6478` | placeholder, keterangan kecil | batas paling pucat untuk teks, 5,6:1 di latar |
| `garis` | `#E5E7EB` | pemisah, bingkai panel | dekoratif, bukan penanda kontrol |
| `garis-kuat` | `#878CA0` | bingkai input | 3,2:1 ke latar, memenuhi batas 3:1 untuk batas kontrol |
| `bahaya` / `bahaya-latar` | `#B42318` / `#FDF3F2` | galat, ditolak, dibatalkan | fungsional saja, 6:1 |
| `sukses` / `sukses-latar` | `#1E6B3A` / `#F1F7F3` | lunas, selesai | fungsional saja, 6:1 |
| `peringatan` / `peringatan-latar` | `#7A4D00` / `#FBF5EA` | menunggu pembayaran | fungsional saja, 6,7:1 |

Warna status tidak pernah jadi satu-satunya penanda: label statusnya selalu tertulis.

**Satu aksen:** gradient ungu-indigo. Setiap layar punya satu titik gradient yang jadi fokus: tombol aksi utama, atau satu blok. Aksi lain pakai tombol bergaris atau tautan `brand-tua`. Kalau semua tombol bergradient, tidak ada yang jadi fokus.

## Tema

Terang saja, tanpa mode gelap. Alasannya: pelanggan menilai warna sablon dan warna kaos di pratinjau 3D, dan admin mencetak laporan. Keduanya butuh latar netral terang yang mendekati hasil akhir di kain dan kertas.

## Tipografi

- **Plus Jakarta Sans** (variable, di-host sendiri lewat `@fontsource-variable/plus-jakarta-sans`). Alasan: typeface buatan Tokotype untuk identitas kota Jakarta, jadi cocok untuk usaha lokal, dan bentuk hurufnya lebar sehingga ukuran kaos, kode pesanan, dan nominal rupiah mudah dibaca.
- Satu keluarga huruf. Hierarki dari ukuran dan ketebalan, bukan dari font kedua.
- Judul: tebal 700 sampai 800, tracking sedikit rapat (`-0.02em`). Isi: 400, 15 sampai 16px, line-height 1.6.
- Angka harga dan jumlah pakai `tabular-nums` supaya kolom rupiah rata.
- Tidak ada label huruf kapital dengan tracking lebar.

## Bentuk

- **Radius:** `tombol` 4px untuk tombol, input, label status. `panel` 8px untuk panel dan dialog. Tidak ada bentuk pil. Radius kecil terasa seperti potongan pola kain, tegas.
- **Bayangan:** tidak ada pada panel atau kartu; pemisahnya garis. Bayangan cuma untuk elemen yang benar-benar melayang di atas halaman: dialog dan menu tarik-turun.
- **Garis:** 1px `garis` untuk pemisah, 1px `garis-kuat` untuk input.

## Motif identitas: jahitan

Garis putus-putus pendek seperti jahitan kain (`.garis-jahitan`, `.bingkai-jahitan`).
Artinya "ruang yang belum terisi", "batas potong", atau "label yang dijahit". Dipakai hemat di lima tempat saja:
1. Area unggah desain (tempat menjatuhkan gambar).
2. Keadaan kosong (belum ada pesanan, belum ada desain).
3. Pemisah antar bagian besar di landing.
4. Pemisah ringkasan harga di form pesanan (seperti garis sobek nota).
5. Label spesifikasi kaos di pembuka landing (seperti label kain yang dijahit di kerah).

Di luar lima tempat itu, garis biasa.

## Jarak

Skala 4px dari Tailwind. Di dalam aplikasi: jarak antar field 16 sampai 20px, antar panel 24px, tepi halaman 16px di HP dan 32px di desktop. Di landing jarak antar bagian bervariasi (64 sampai 128px) mengikuti RHYTHM 3.

## Ikon

`lucide-react` tetap dipakai karena sudah ada di seluruh halaman. Ikon cuma boleh menandai benda atau aksi yang nyata (kaos, keranjang, unggah, truk pengiriman). Tidak ada ikon bintang, kilat, atau sparkle. Kalau tidak ada ikon yang pas, pakai teks saja.

## Logo

Sementara: ikon kaos + tulisan "PAS Production" (komponen `Logo`), tanpa kotak atau gradient. Logo asli dari pemilik menyusul.

## Gerak

- Aplikasi (MOTION 1): transisi hover dan fokus 120ms saja. Indikator memuat boleh berputar karena fungsional.
- Landing (MOTION 2): boleh transisi masuk sederhana saat di-scroll, sekali saja, tanpa loop.
- Semua gerak berhenti di `prefers-reduced-motion: reduce`.

## Aksesibilitas dasar

- Fokus keyboard: garis 2px `brand-tua` dengan jarak 2px dari elemen (putih di atas blok gradient).
- Semua kontrol `cursor: pointer`, yang nonaktif `cursor: not-allowed`.
- Target sentuh minimal 44px.
- Setiap input punya label yang terlihat.

## Teks

- Bahasa Indonesia, sapaan "kamu", nada santai tapi jelas.
- Tombol menyebut aksinya: "Simpan desain", "Bayar DP 50%", "Kirim pengingat". Bukan "Mulai" atau "Pelajari lebih lanjut".
- Tidak ada tanda pisah panjang (em dash). Pakai koma, titik, titik dua, atau kurung.
- Tidak ada emoji di tampilan.
- Tidak ada angka, testimoni, atau klaim yang tidak bisa dibuktikan.

## Panel admin (Fase 8)

- Sidebar putih di kiri (desktop), bar atas + menu lipat di HP. Menu aktif: latar `brand-muda` + huruf tebal.
- Data tampil di tabel bergaris (`components/admin/Tabel.jsx`), tanpa kartu berbayang. Tabel digulir di dalam bingkainya sendiri di HP.
- Daftar dibuat ringkas; rincian pesanan ada di halaman detail (`/admin/orders/:id`, `/status/:id`), bukan baris yang dibuka-tutup.
- Garis tahap produksi (`GarisTahap`) hanya penanda visual; nama tahap selalu tertulis di sebelahnya.
- Pelunasan hanya lewat payment gateway. Admin tidak memverifikasi transfer, cukup mengirim pengingat dari menu Tagihan.
