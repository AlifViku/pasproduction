# Pemetaan Lengkap Class Diagram Sistem PAS Production
**Program Studi Teknik Informatika - Universitas Komputer Indonesia**  
**Penulis:** Alif Vidya Kusumah  
**Sistem:** Web Kustomisasi Desain Baju 3D & Konveksi PAS Production  
**Metodologi:** Object-Oriented Analysis and Design (OOAD) - Subbab 3.5.3 Class Diagram  

---

## 1. Ikhtisar Arsitektur Kelas Sistem

Berdasarkan analisis menyeluruh terhadap seluruh *source code* (React Vite, Three.js, Zustand Store, Laravel Backend, Fonnte WhatsApp API Gateway, Mayar Payment Gateway, dan Google Gemini Flash AI), arsitektur kelas pada sistem PAS Production dipetakan ke dalam dua sudut pandang akademik:

1. **Kelompok 1: Entitas Domain Sistem (Domain / Entity Classes)**  
   Terdiri dari **11 Kelas** data dan entitas bisnis utama yang wajib ada dalam pemodelan data berorientasi objek skripsi.
2. **Kelompok 2: Layanan & Utilitas Sistem (Service & Utility Classes)**  
   Terdiri dari **5 Kelas** penanganan integrasi pihak ketiga, pemrosesan citra kanvas 3D, kecerdasan buatan (AI), dan manajemen status aplikasi.

Total keseluruhan arsitektur mencakup **16 Kelas Terstruktur** dengan **25 Relasi & Asosiasi Komprehensif**.

---

## 2. Rincian Kelas Entitas Sistem (Domain Classes)

### 1. `User` (Superclass / Generalization)
*Kelas abstrak/induk yang merepresentasikan seluruh akun pengguna sistem PAS Production.*

* **Atribut:**
  * `- id_user: String`
  * `- role: String` *(admin / customer)*
  * `- nama: String`
  * `- email: String`
  * `- password: String`
  * `- nomor_telepon: String`
  * `- status: String` *(active / inactive)*
* **Method:**
  * `+ login(email: String, password: String): Boolean`
  * `+ logout(): void`
  * `+ resetPassword(email: String): Boolean`
  * `+ updateProfile(nama: String, telepon: String, passwordBaru: String): Boolean`

---

### 2. `Pelanggan` (Subclass dari `User`)
*Entitas akun pelanggan yang memiliki hak akses memesan baju dan merancang kustomisasi 3D.*

* **Atribut:**
  * `- alamat: String`
* **Method:**
  * `+ registrasi(data: Pelanggan): Boolean`
  * `+ merancangDesain3D(): Desain3D`
  * `+ membuatPesanan(pesanan: Pesanan): Boolean`
  * `+ melihatRiwayatPesanan(): List<Pesanan>`
  * `+ melihatDetailPesanan(id_pesanan: String): Pesanan`
  * `+ melakukanPembayaran(id_pesanan: String, skema: String): Pembayaran`
  * `+ unggahBuktiPelunasan(id_pesanan: String, bukti: String): Boolean`

---

### 3. `Admin` (Subclass dari `User`)
*Entitas pengelola operasional konveksi dan manajemen sistem.*

* **Atribut:**
  * `- id_admin: String`
* **Method:**
  * `+ melihatDataPesanan(): List<Pesanan>`
  * `+ memeriksaDesain3D(id_desain: String): Desain3D`
  * `+ memperbaruiStatusPesanan(id_pesanan: String, status: String): Boolean`
  * `+ verifikasiPelunasan(id_pesanan: String, status: String, catatan: String): Boolean`
  * `+ kirimPengingatPelunasan(id_pesanan: String): Boolean`
  * `+ mengelolaDataAkun(id_user: String, status: String): Boolean`
  * `+ mengelolaHargaProduk(id_produk: String, hargaBaru: Double): Boolean`
  * `+ mengonfigurasiGateway(token: String, phone: String): Boolean`
  * `+ melihatDataKeuangan(): LaporanKeuangan`

---

### 4. `Produk` (Master Kaos)
*Entitas master data model baju kaos yang disediakan konveksi.*

* **Atribut:**
  * `- id_produk: String`
  * `- nama_produk: String`
  * `- harga_dasar: Double`
  * `- tipe_lengan: String` *(short / long)*
* **Method:**
  * `+ getDetailProduk(): Produk`
  * `+ updateHarga(hargaBaru: Double): Boolean`

---

### 5. `Desain3D` (Spesifikasi Kustomisasi 3D)
*Entitas penyimpanan konfigurasi desain baju custom hasil manipulasi kanvas 3D Three.js.*

* **Atribut:**
  * `- id_desain: String`
  * `- id_pelanggan: String`
  * `- warna_dasar: String` *(Hex Color Code)*
  * `- file_logo: String` *(URL / Base64)*
  * `- pola_depan: String`
  * `- pola_belakang: String`
  * `- desain_penuh_depan: String`
  * `- desain_penuh_belakang: String`
  * `- posisi_decal: String` *(x, y, z)*
  * `- rotasi_decal: Float`
  * `- skala_logo: Float`
  * `- teks_kustom: String`
  * `- warna_teks: String`
  * `- tipe_lengan: String` *(short / long)*
* **Method:**
  * `+ simpanDesain(): String`
  * `+ updateDesain(id_desain: String, data: Desain3D): Boolean`
  * `+ getPratinjau3D(id_desain: String): Desain3D`

---

### 6. `Pesanan` (Order Transaksi)
*Entitas utama transaksi pemesanan baju custom konveksi.*

* **Atribut:**
  * `- id_pesanan: String`
  * `- id_pelanggan: String`
  * `- id_produk: String`
  * `- id_desain: String`
  * `- jenis_bahan: String` *(Cotton Combed 30s/24s)*
  * `- jenis_sablon: String` *(DTF, Plastisol, Rubber)*
  * `- total_kuantitas: Integer` *(Min. 12 pcs)*
  * `- total_harga: Double`
  * `- catatan: String`
  * `- status_pesanan: String` *(Menunggu Pembayaran, Pembayaran Diterima, Desain Direview, Pemotongan Kain, Sablon/Bordir, Penjahitan, Quality Control, Siap Dikirim, Selesai, Dibatalkan)*
  * `- tanggal_pesanan: DateTime`
* **Method:**
  * `+ buatPesanan(): Boolean`
  * `+ updateStatus(statusBaru: String): Boolean`
  * `+ hitungTotalBiaya(): Double`
  * `+ batalkanPesanan(): Boolean`
  * `+ getDetailPesanan(): Pesanan`

---

### 7. `DetailPesanan` (Variasi Ukuran - Komposisi)
*Rincian pecahan ukuran baju (breakdown size) per pesanan, mencakup ukuran standar maupun ukuran kustom badan.*

* **Atribut:**
  * `- id_detail: String`
  * `- id_pesanan: String`
  * `- tipe_ukuran: String` *(standard / custom)*
  * `- ukuran: String` *(S, M, L, XL, XXL)*
  * `- panjang_badan: Float` *(khusus kustom)*
  * `- lebar_dada: Float` *(khusus kustom)*
  * `- panjang_lengan: Float` *(khusus kustom)*
  * `- lebar_bahu: Float` *(khusus kustom)*
  * `- kuantitas: Integer`
  * `- subtotal: Double`
* **Method:**
  * `+ hitungSubtotal(hargaSatuan: Double): Double`

---

### 8. `Pembayaran` (Payment Entity)
*Entitas pencatatan transaksi pembayaran digital maupun konfirmasi pelunasan.*

* **Atribut:**
  * `- id_pembayaran: String`
  * `- id_pesanan: String`
  * `- id_pelanggan: String`
  * `- skema_pembayaran: String` *(DP 50% / Pelunasan 100%)*
  * `- kanal_pembayaran: String` *(QRIS, VA BCA, VA Mandiri, E-Wallet)*
  * `- payment_gateway: String` *(Mayar)*
  * `- nominal_bayar: Double`
  * `- sisa_tagihan: Double`
  * `- status_pembayaran: String` *(Menunggu Pembayaran, Menunggu Verifikasi, Lunas, Ditolak)*
  * `- bukti_transfer: String`
  * `- catatan_verifikasi: String`
  * `- tanggal_bayar: DateTime`
* **Method:**
  * `+ bayarViaMayar(order: Pesanan, skema: String): Boolean`
  * `+ unggahBuktiPelunasan(bukti: String): Boolean`
  * `+ verifikasiPelunasan(status: String, catatan: String): Boolean`

---

### 9. `Notifikasi` (Notification Log)
*Entitas riwayat log pengiriman notifikasi otomatis.*

* **Atribut:**
  * `- id_notifikasi: String`
  * `- id_pesanan: String`
  * `- id_penerima: String`
  * `- nomor_tujuan: String`
  * `- pesan: String`
  * `- status_kirim: String` *(Sent / Failed)*
  * `- tanggal_kirim: DateTime`
* **Method:**
  * `+ catatLogNotifikasi(): Boolean`

---

### 10. `LaporanKeuangan` (Financial Report)
*Entitas kalkulasi omzet dan rekapitulasi data keuangan konveksi.*

* **Atribut:**
  * `- id_laporan: String`
  * `- total_pendapatan: Double`
  * `- total_transaksi_berhasil: Integer`
  * `- total_menunggu_verifikasi: Integer`
  * `- rata_rata_nilai_order: Double`
  * `- filter_status: String`
  * `- tanggal_cetak: Date`
* **Method:**
  * `+ hitungMetrikKeuangan(orders: List<Pesanan>, payments: List<Pembayaran>): void`
  * `+ filterTransaksi(status: String, query: String): List<Pesanan>`
  * `+ cetakLaporan(): void`

---

### 11. `PengaturanSistem` (System & Gateway Config)
*Entitas konfigurasi token Fonnte WhatsApp, nomor admin, dan kredensial sistem.*

* **Atribut:**
  * `- id_pengaturan: String`
  * `- fonnte_token: String`
  * `- admin_whatsapp_phone: String`
  * `- status_perangkat_wa: String` *(Connected / Disconnected)*
  * `- gemini_api_key: String`
  * `- gemini_model: String`
* **Method:**
  * `+ simpanPengaturan(token: String, phone: String): Boolean`
  * `+ periksaKoneksiPerangkat(): Boolean`
  * `+ ujiKirimPesan(target: String, pesan: String): Boolean`

---

## 3. Rincian Kelas Layanan & Utilitas (Service & Utility Classes)

### 12. `NotifikasiHelper` / `FonnteService` (WhatsApp Service)
*Layanan penghubung ke REST API Fonnte Gateway (`backend-laravel/app/Helpers/NotifikasiHelper.php` & `src/services/fonnteService.js`).*

* **Atribut:**
  * `- fonnteUrl: String`
  * `- token: String`
* **Method:**
  * `+ formatNomorWhatsApp(nomor: String): String`
  * `+ kirimPesan(target: String, pesan: String): Boolean`
  * `+ sendOrderCreatedCustomerNotification(order: Pesanan): Boolean`
  * `+ sendOrderCreatedAdminNotification(order: Pesanan): Boolean`
  * `+ sendPaymentUploadedAdminNotification(order: Pesanan): Boolean`
  * `+ sendPaymentVerifiedNotification(order: Pesanan, isApproved: Boolean, notes: String): Boolean`
  * `+ sendOrderStatusUpdateNotification(order: Pesanan, newStatus: String): Boolean`
  * `+ sendPaymentReminderNotification(order: Pesanan): Boolean`

---

### 13. `MayarGatewayService` (Payment Service)
*Layanan integrasi transaksi digital Mayar Payment Modal (`src/components/ui/MayarPaymentModal.jsx`).*

* **Atribut:**
  * `- merchantId: String`
  * `- defaultCountdown: Integer` *(15 menit)*
* **Method:**
  * `+ generateVirtualAccount(orderId: String): String`
  * `+ hitungSkemaPembayaran(totalPrice: Double, scheme: String): Object`
  * `+ prosesTransaksiDigital(orderData: Pesanan, channel: String): Object`

---

### 14. `GeminiAIService` (AI Smart Assistant)
*Layanan kecerdasan buatan Google Gemini Flash (`src/services/geminiService.js`).*

* **Atribut:**
  * `- apiKey: String`
  * `- activeModel: String` *(gemini-3.5-flash)*
* **Method:**
  * `+ extractArtworkWithGemini(imageBase64: String): Object`
  * `+ generateGraphicWithGemini(prompt: String, style: String): String`
  * `+ getOutfitFashionCritique(shirtColorHex: String, designTitle: String): String`
  * `+ processFinishedMockupToDecal(imageBase64: String): String`

---

### 15. `ImageProcessor` (Canvas & Graphic Utilities)
*Layanan manipulasi citra kanvas dan ekstraksi desain (`src/utils/imageUtils.js`).*

* **Atribut:**
  * `- defaultTolerance: Integer`
* **Method:**
  * `+ detectDominantColor(canvas: Object): String`
  * `+ autoTrimTransparent(canvas: Object): Object`
  * `+ removeFabricFringe(canvas: Object, fabricRgb: Object): Object`
  * `+ extractArtwork(imageSrc: String, options: Object): Promise<String>`
  * `+ replaceColorInImage(imageSrc: String, srcHex: String, dstHex: String): Promise<String>`
  * `+ addContourOutline(imageSrc: String, options: Object): Promise<String>`

---

### 16. `AppStore` (State Management / Controller Layer)
*Pengelola keadaan (Zustand state store) aplikasi pada `src/store/useStore.js`.*

* **Atribut:**
  * `- currentUser: User`
  * `- users: List<User>`
  * `- products: List<Produk>`
  * `- orders: List<Pesanan>`
  * `- designs: List<Desain3D>`
* **Method:**
  * `+ login(email: String, password: String): Object`
  * `+ logout(): void`
  * `+ register(userData: Object): Object`
  * `+ updateProfile(updates: Object): void`
  * `+ updateUserStatus(id: String, status: String): void`
  * `+ updateProductPrice(id: String, newPrice: Double): void`
  * `+ addOrder(order: Pesanan): void`
  * `+ updateOrderStatus(id: String, status: String): void`
  * `+ verifyPayment(id: String, status: String, notes: String): void`
  * `+ updatePaymentProof(id: String, proof: String): void`
  * `+ saveDesign(design: Desain3D): void`
  * `+ updateDesign(id: String, updates: Object): void`

---

## 4. Matriks Pemetaan Seluruh Relasi & Asosiasi (25 Relasi Sistem)

Tabel berikut menyajikan seluruh relasi antar-kelas, jenis relasi UML yang diterapkan, multiplisitas (kardinalitas), serta makna fungsional bisnisnya secara komprehensif dalam sistem PAS Production:

| No | Kelas Asal (*Source*) | Jenis Relasi UML | Kardinalitas (*Multiplicity*) | Kelas Tujuan (*Target*) | Makna Fungsional Relasi Bisnis |
| :---: | :--- | :---: | :---: | :--- | :--- |
| **1** | `Pelanggan` | **Generalization** | `is-a` | `User` | `Pelanggan` mewarisi seluruh atribut kredensial (`email`, `password`, `telepon`) dan method dasar dari kelas induk `User`. |
| **2** | `Admin` | **Generalization** | `is-a` | `User` | `Admin` mewarisi seluruh hak akses dasar dari `User` dengan wewenang khusus operasional konveksi. |
| **3** | `Admin` | **Association** | `1` ──── `0..*` | `Pelanggan` | 1 Admin mengelola data akun pelanggan (mengubah status aktif/nonaktif pada Use Case #17). |
| **4** | `Pelanggan` | **Association** | `1` ──── `0..*` | `Desain3D` | 1 Pelanggan dapat membuat 0 sampai banyak rancangan desain baju custom 3D (Use Case #7). |
| **5** | `Pelanggan` | **Association** | `1` ──── `1..*` | `Pesanan` | 1 Pelanggan dapat melakukan satu atau banyak transaksi pemesanan baju custom (Use Case #8). |
| **6** | `Pelanggan` | **Association** | `1` ──── `1..*` | `Pembayaran` | 1 Pelanggan melakukan pembayaran digital dan mengunggah bukti pelunasan tagihan (Use Case #12). |
| **7** | `Pelanggan` | **Association** | `1` ──── `0..*` | `Notifikasi` | 1 Pelanggan menerima banyak pesan perkembangan pesanan ke nomor WhatsApp miliknya (Use Case #11). |
| **8** | `Admin` | **Association** | `1` ──── `0..*` | `Pesanan` | 1 Admin memantau seluruh daftar pesanan dan memperbarui status perkembangan produksi (Use Case #13 & #15). |
| **9** | `Admin` | **Association** | `1` ──── `0..*` | `Desain3D` | 1 Admin memeriksa visual rancangan desain baju 3D pelanggan sebelum diproduksi (Use Case #14). |
| **10** | `Admin` | **Association** | `1` ──── `0..*` | `Pembayaran` | 1 Admin memeriksa bukti dan mengonfirmasi pelunasan sisa pembayaran pesanan (Use Case #16). |
| **11** | `Admin` | **Association** | `1` ──── `1..*` | `Produk` | 1 Admin mengelola master data produk dan memperbarui harga dasar kaos konveksi (`AdminProducts.jsx`). |
| **12** | `Admin` | **Association** | `1` ──── `0..*` | `Notifikasi` | 1 Admin memantau status pengiriman WA, menerima pesan pesanan masuk, serta mengirim pengingat manual (`WhatsappCustomerModal.jsx`). |
| **13** | `Admin` | **Association** | `1` ──── `1` | `LaporanKeuangan` | 1 Admin mengakses, memfilter, dan mencetak laporan keuangan konveksi (Use Case #18). |
| **14** | `Admin` | **Association** | `1` ──── `1` | `PengaturanSistem` | 1 Admin mengonfigurasi pengaturan sistem (token Fonnte WA, nomor resmi, dan API Key Gemini). |
| **15** | `Pesanan` | **Association** | `1..*` ──── `1` | `Produk` | Banyak pesanan memilih tepat 1 model master kaos (lengan pendek / lengan panjang). |
| **16** | `Pesanan` | **Association** | `1` ──── `1` | `Desain3D` | 1 pesanan mengikat tepat 1 rancangan konfigurasi desain 3D yang dibuat pelanggan. |
| **17** | `Pesanan` | **Composition** (`◆`) | `1` ──◆ `1..*` | `DetailPesanan` | 1 pesanan tersusun dari satu atau banyak pecahan rincian ukuran baju (standar & kustom). Jika pesanan dihapus, data rincian ukuran ikut terhapus (*strong lifecycle dependency*). |
| **18** | `Pesanan` | **Association** | `1` ──── `1..2` | `Pembayaran` | 1 pesanan memiliki 1 atau 2 transaksi pembayaran: Pembayaran Lunas Langsung (1x) atau Pembayaran Uang Muka DP 50% dilanjutkan Pelunasan (2x). |
| **19** | `Pesanan` | **Association** | `1` ──── `0..*` | `Notifikasi` | 1 pesanan menghasilkan banyak riwayat pengiriman pesan WhatsApp sesuai tahapan status produksi (*order created*, *payment confirmed*, *status update*, *reminder*). |
| **20** | `Pembayaran` | **Association** | `1` ──── `1..*` | `Notifikasi` | Setiap peristiwa pembayaran (DP berhasil diverifikasi atau konfirmasi pelunasan) memicu pesan notifikasi WhatsApp. |
| **21** | `LaporanKeuangan` | **Aggregation** (`◇`) | `1` ──◇ `0..*` | `Pesanan` | Laporan keuangan menghimpun dan merekapitulasi seluruh transaksi pesanan yang sah untuk menghitung omzet konveksi. |
| **22** | `LaporanKeuangan` | **Aggregation** (`◇`) | `1` ──◇ `0..*` | `Pembayaran` | Laporan keuangan merangkum data arus kas masuk dari seluruh pembayaran berstatus lunas. |
| **23** | `Desain3D` | **Association** | `0..*` ──── `1` | `Produk` | Rancangan desain 3D mengacu pada model dasar kaos produk (lengan pendek / lengan panjang) yang dimuat pada Three.js. |
| **24** | Modul Domain | **Dependency** (`─ ─ ─ ▷`) | - | Modul Service | `Pesanan` memicu `NotifikasiHelper` dan memanggil `MayarGatewayService`. `Desain3D` bergantung pada `GeminiAIService` dan `ImageProcessor`. |
| **25** | `AppStore` | **Dependency** (`─ ─ ─ ▷`) | - | Seluruh Entitas | Zustand `AppStore` bertindak sebagai Controller State Manager yang mengelola siklus hidup data seluruh model aplikasi. |

---

## 5. Penjelasan Naratif Relasi untuk Sidang & Bab 3 Skripsi

Dalam menjawab pertanyaan dosen penguji atau penyusunan naskah Subbab 3.5.3, berikut argumentasi logis pemilihan relasi UML:

### A. Mengapa `Pelanggan` dan `Admin` Menggunakan Relasi *Generalization*?
Keduanya merupakan entitas pengguna yang memiliki kesamaan atribut autentikasi (`id_user`, `nama`, `email`, `password`, `status`) dan perilaku dasar (`login`, `logout`, `resetPassword`). Dengan memisahkan ke dalam kelas induk `User`, sistem menerapkan prinsip *Object-Oriented Inheritance*, menghindari redundansi atribut pada database, dan mempermudah autentikasi berbasis *Role-Based Access Control* (RBAC).

### B. Mengapa Ada Relasi Langsung Antara `Admin` dengan `Pelanggan`, `Produk`, dan `Desain3D`?
Di dalam use case:
* Admin memiliki wewenang untuk menonaktifkan atau mengaktifkan akun customer tertentu (Use Case #17: Mengelola Data Akun Pelanggan).
* Admin berwenang mengubah harga dasar kaos (pada `AdminProducts.jsx`).
* Admin memiliki antarmuka khusus untuk membuka dan menginspeksi rancangan 3D Three.js yang diajukan pelanggan sebelum proses pemotongan kain dan sablon dimulai (Use Case #14: Memeriksa Desain Baju 3D).  
Oleh sebab itu, garis asosiasi langsung antara `Admin` ke ketiga kelas ini wajib dimodelkan agar mencerminkan hak akses operasional admin.

### C. Mengapa Relasi `Pesanan` ke `DetailPesanan` adalah *Composition* (`◆`) Bukan Asosiasi Biasa?
Relasi ini merupakan hubungan kepemilikan mutlak (*Whole-Part*). Sebuah objek `DetailPesanan` (misalnya: Ukuran Standar L = 10 pcs, atau Ukuran Kustom PB=72, LD=54 = 2 pcs) tidak memiliki arti dan tidak boleh eksis tanpa adanya induk `Pesanan`. Apabila sebuah `Pesanan` dihapus atau dibatalkan dari sistem, seluruh catatan variasi ukuran di dalam `DetailPesanan` secara otomatis wajib ikut dihapus.

### D. Mengapa Multiplisitas Relasi `Pesanan` ke `Pembayaran` adalah `1` ke `1..2`?
Aplikasi PAS Production menerapkan dua skema pembayaran:
1. **Skema Lunas (Full Payment 100%)**: Pesanan hanya menghasilkan **1** objek `Pembayaran`.
2. **Skema Uang Muka (DP 50%)**: Pesanan menghasilkan **2** objek `Pembayaran`, yaitu transaksi pertama saat pembayaran DP 50% via Mayar Gateway, dan transaksi kedua saat konfirmasi pelunasan sisa tagihan 50%. Oleh karena itu, kardinalitas minimumnya adalah `1` dan maksimumnya adalah `2` (`1..2`).

### E. Mengapa Relasi `LaporanKeuangan` ke `Pesanan` dan `Pembayaran` Menggunakan *Aggregation* (`◇`)?
`LaporanKeuangan` merangkum (*aggregates*) banyak objek pesanan dan pembayaran untuk menghasilkan total omzet dan grafik metrik. Namun, hubungan ini bersifat agregasi longgar: jika laporan keuangan dicetak atau di-refresh, data transaksi `Pesanan` dan `Pembayaran` aslinya **tidak ikut terhapus** dari database.

---

## 6. Diagram Lengkap Relasi Class Diagram (Mermaid)

```mermaid
classDiagram
    direction TB

    %% Superclass & Subclass (Generalization)
    class User {
        -String id_user
        -String role
        -String nama
        -String email
        -String password
        -String nomor_telepon
        -String status
        +login(email, password) Boolean
        +logout() void
        +resetPassword(email) Boolean
        +updateProfile(nama, telepon, passwordBaru) Boolean
    }

    class Pelanggan {
        -String alamat
        +registrasi(data) Boolean
        +merancangDesain3D() Desain3D
        +membuatPesanan(pesanan) Boolean
        +melihatRiwayatPesanan() List~Pesanan~
        +melihatDetailPesanan(id_pesanan) Pesanan
        +melakukanPembayaran(id_pesanan, skema) Pembayaran
        +unggahBuktiPelunasan(id_pesanan, bukti) Boolean
    }

    class Admin {
        -String id_admin
        +melihatDataPesanan() List~Pesanan~
        +memeriksaDesain3D(id_desain) Desain3D
        +memperbaruiStatusPesanan(id_pesanan, status) Boolean
        +verifikasiPelunasan(id_pesanan, status, catatan) Boolean
        +kirimPengingatPelunasan(id_pesanan) Boolean
        +mengelolaDataAkun(id_user, status) Boolean
        +mengelolaHargaProduk(id_produk, hargaBaru) Boolean
        +mengonfigurasiGateway(token, phone) Boolean
        +melihatDataKeuangan() LaporanKeuangan
    }

    User <|-- Pelanggan : Generalization
    User <|-- Admin : Generalization

    %% Entitas Produk & Desain
    class Produk {
        -String id_produk
        -String nama_produk
        -Double harga_dasar
        -String tipe_lengan
        +getDetailProduk() Produk
        +updateHarga(hargaBaru) Boolean
    }

    class Desain3D {
        -String id_desain
        -String id_pelanggan
        -String warna_dasar
        -String file_logo
        -String pola_depan
        -String pola_belakang
        -String posisi_decal
        -Float rotasi_decal
        -Float skala_logo
        -String teks_kustom
        -String warna_teks
        -String tipe_lengan
        +simpanDesain() String
        +updateDesain(id_desain, data) Boolean
        +getPratinjau3D(id_desain) Desain3D
    }

    %% Entitas Pesanan & Detail
    class Pesanan {
        -String id_pesanan
        -String id_pelanggan
        -String id_produk
        -String id_desain
        -String jenis_bahan
        -String jenis_sablon
        -Integer total_kuantitas
        -Double total_harga
        -String catatan
        -String status_pesanan
        -DateTime tanggal_pesanan
        +buatPesanan() Boolean
        +updateStatus(statusBaru) Boolean
        +hitungTotalBiaya() Double
        +batalkanPesanan() Boolean
        +getDetailPesanan() Pesanan
    }

    class DetailPesanan {
        -String id_detail
        -String id_pesanan
        -String tipe_ukuran
        -String ukuran
        -Float panjang_badan
        -Float lebar_dada
        -Float panjang_lengan
        -Float lebar_bahu
        -Integer kuantitas
        -Double subtotal
        +hitungSubtotal(hargaSatuan) Double
    }

    %% Entitas Pembayaran & Notifikasi
    class Pembayaran {
        -String id_pembayaran
        -String id_pesanan
        -String id_pelanggan
        -String skema_pembayaran
        -String kanal_pembayaran
        -String payment_gateway
        -Double nominal_bayar
        -Double sisa_tagihan
        -String status_pembayaran
        -String bukti_transfer
        -String catatan_verifikasi
        -DateTime tanggal_bayar
        +bayarViaMayar(order, skema) Boolean
        +unggahBuktiPelunasan(bukti) Boolean
        +verifikasiPelunasan(status, catatan) Boolean
    }

    class Notifikasi {
        -String id_notifikasi
        -String id_pesanan
        -String id_penerima
        -String nomor_tujuan
        -String pesan
        -String status_kirim
        -DateTime tanggal_kirim
        +catatLogNotifikasi() Boolean
    }

    %% Entitas Laporan & Pengaturan
    class LaporanKeuangan {
        -String id_laporan
        -Double total_pendapatan
        -Integer total_transaksi_berhasil
        -Integer total_menunggu_verifikasi
        -Double rata_rata_nilai_order
        -String filter_status
        -Date tanggal_cetak
        +hitungMetrikKeuangan(orders, payments) void
        +filterTransaksi(status, query) List~Pesanan~
        +cetakLaporan() void
    }

    class PengaturanSistem {
        -String id_pengaturan
        -String fonnte_token
        -String admin_whatsapp_phone
        -String status_perangkat_wa
        -String gemini_api_key
        -String gemini_model
        +simpanPengaturan(token, phone) Boolean
        +periksaKoneksiPerangkat() Boolean
        +ujiKirimPesan(target, pesan) Boolean
    }

    %% Service & Utility Classes
    class NotifikasiHelper {
        -String fonnteUrl
        -String token
        +formatNomorWhatsApp(nomor) String
        +kirimPesan(target, pesan) Boolean
        +sendOrderCreatedCustomerNotification(order) Boolean
        +sendOrderCreatedAdminNotification(order) Boolean
        +sendPaymentUploadedAdminNotification(order) Boolean
        +sendPaymentVerifiedNotification(order, isApproved, notes) Boolean
        +sendOrderStatusUpdateNotification(order, newStatus) Boolean
        +sendPaymentReminderNotification(order) Boolean
    }

    class MayarGatewayService {
        -String merchantId
        -Integer defaultCountdown
        +generateVirtualAccount(orderId) String
        +hitungSkemaPembayaran(totalPrice, scheme) Object
        +prosesTransaksiDigital(orderData, channel) Object
    }

    class GeminiAIService {
        -String apiKey
        -String activeModel
        +extractArtworkWithGemini(imageBase64) Object
        +generateGraphicWithGemini(prompt, style) String
        +getOutfitFashionCritique(shirtColorHex, designTitle) String
        +processFinishedMockupToDecal(imageBase64) String
    }

    class ImageProcessor {
        -Integer defaultTolerance
        +detectDominantColor(canvas) String
        +autoTrimTransparent(canvas) Object
        +removeFabricFringe(canvas, fabricRgb) Object
        +extractArtwork(imageSrc, options) Promise
        +replaceColorInImage(imageSrc, srcHex, dstHex) Promise
        +addContourOutline(imageSrc, options) Promise
    }

    %% Relasi Aktor Pelanggan
    Pelanggan "1" --> "0..*" Desain3D : membuat
    Pelanggan "1" --> "1..*" Pesanan : melakukan
    Pelanggan "1" --> "1..*" Pembayaran : membayar tagihan
    Pelanggan "1" --> "0..*" Notifikasi : menerima WA
    
    %% Relasi Aktor Admin
    Admin "1" --> "0..*" Pelanggan : mengelola akun
    Admin "1" --> "0..*" Pesanan : memverifikasi & update
    Admin "1" --> "0..*" Desain3D : memeriksa 3D
    Admin "1" --> "0..*" Pembayaran : konfirmasi lunas
    Admin "1" --> "1..*" Produk : mengelola harga
    Admin "1" --> "0..*" Notifikasi : memantau & kirim WA
    Admin "1" --> "1" LaporanKeuangan : memantau & cetak
    Admin "1" --> "1" PengaturanSistem : mengonfigurasi

    %% Relasi Transaksi Pesanan & Desain
    Pesanan "1..*" --> "1" Produk : memilih model
    Pesanan "1" --> "1" Desain3D : menerapkan
    Pesanan "1" *-- "1..*" DetailPesanan : tersusun dari (Komposisi)
    Pesanan "1" --> "1..2" Pembayaran : menghasilkan
    Pesanan "1" --> "0..*" Notifikasi : memicu progres WA
    Pembayaran "1" --> "1..*" Notifikasi : konfirmasi transfer WA
    Desain3D "0..*" --> "1" Produk : mengacu pola

    %% Relasi Laporan Keuangan (Agregasi)
    LaporanKeuangan "1" o-- "0..*" Pesanan : merangkum omzet
    LaporanKeuangan "1" o-- "0..*" Pembayaran : menghimpun kas

    %% Hubungan Ketergantungan Layanan (Dependency)
    Pesanan ..> NotifikasiHelper : pemicu WhatsApp
    Pembayaran ..> MayarGatewayService : gateway Mayar
    Desain3D ..> GeminiAIService : analisis AI
    Desain3D ..> ImageProcessor : olah grafis kanvas
    PengaturanSistem ..> NotifikasiHelper : konfigurasi API
```


---

## 7. Perancangan Lengkap Class Diagram Pola MVC (Model - View - Controller)

Dalam arsitektur perangkat lunak berorientasi objek modern (khususnya skripsi berbasis web React + Laravel REST API), sistem PAS Production menerapkan pola desain **MVC (Model - View - Controller)** atau **BCE (Boundary - Control - Entity)**. 

Pola ini memisahkan tanggung jawab sistem menjadi 3 lapisan independen:
1. **View (`<<View>>` / `<<Boundary>>`)**: Komponen antarmuka pengguna grafis (halaman, formulir, kanvas 3D, dan modal dialog di React) yang menerima interaksi fisik dari aktor.
2. **Controller (`<<Controller>>` / `<<Control>>`)**: Pengendali logika bisnis dan *state manager* (Zustand store dan backend controller) yang memvalidasi input, mengatur alur data, dan memanggil layanan pihak ketiga.
3. **Model (`<<Model>>` / `<<Entity>>`)**: Entitas data bisnis (`User`, `Pesanan`, `Desain3D`, `Pembayaran`, dll) yang merepresentasikan basis data.

---

### A. Rincian Formal Kelas-Kelas View (16 Kelas View MVC)

Setiap kelas View memiliki atribut berupa komponen antarmuka pengguna (*UI Controls*) dan *method* berupa penangan aksi (*event handler / render function*):

#### 1. `LandingPageView` (File: `src/pages/customer/Home.jsx`)
* **Atribut UI:**
  * `- heroSection: HeroBanner`
  * `- stepList: StepCardContainer`
  * `- featureList: FeatureCardContainer`
  * `- btnPesanSekarang: Button`
  * `- btnBuatAkun: Button`
* **Method UI:**
  * `+ renderLandingPage(): void`
  * `+ onPesanSekarangClick(): void`
  * `+ onBuatAkunClick(): void`

#### 2. `LoginView` (File: `src/pages/auth/Login.jsx`)
* **Atribut UI:**
  * `- txtEmail: InputField`
  * `- txtPassword: InputField`
  * `- btnLogin: Button`
  * `- linkResetPassword: Link`
  * `- alertError: AlertBox`
* **Method UI:**
  * `+ handleInputChange(e: Event): void`
  * `+ onSubmitLogin(e: FormEvent): void`
  * `+ onResetPasswordClick(): void`
  * `+ displayLoginError(pesan: String): void`

#### 3. `RegisterView` (File: `src/pages/auth/Register.jsx`)
* **Atribut UI:**
  * `- txtNamaLengkap: InputField`
  * `- txtEmail: InputField`
  * `- txtPassword: InputField`
  * `- txtNomorTelepon: InputField`
  * `- txtAlamatLengkap: TextArea`
  * `- btnDaftar: Button`
* **Method UI:**
  * `+ handleFormChange(field: String, val: String): void`
  * `+ onSubmitRegister(e: FormEvent): void`
  * `+ validateFormInput(): Boolean`

#### 4. `ProfileView` (File: `src/pages/auth/Profile.jsx`)
* **Atribut UI:**
  * `- txtNama: InputField`
  * `- txtTelepon: InputField`
  * `- txtPasswordBaru: InputField`
  * `- txtKonfirmasiPassword: InputField`
  * `- btnSimpanPerubahan: Button`
* **Method UI:**
  * `+ onLoadProfileData(user: User): void`
  * `+ onUpdateProfileClick(e: FormEvent): void`
  * `+ showSuccessNotification(): void`

#### 5. `Design3DEditorView` (File: `src/pages/customer/Design3D.jsx` & `Shirt_baked.jsx`)
* **Atribut UI:**
  * `- canvasThreeJS: Canvas3D` *(Viewport Model 3D Three.js)*
  * `- colorPalette: ColorPickerComponent`
  * `- fileInputLogo: FileUpload`
  * `- txtDecalTeks: InputField`
  * `- sliderSkalaLogo: Slider`
  * `- radioTipeLengan: RadioGroup`
  * `- btnSimpanDesain: Button`
  * `- btnLanjutPesan: Button`
* **Method UI:**
  * `+ handleColorChange(hexColor: String): void`
  * `+ handleLogoUpload(file: File): void`
  * `+ handleDecalTransform(pos: Vector3, scale: Float): void`
  * `+ handleTextDecalChange(teks: String, warna: String): void`
  * `+ onSimpanDesainClick(): void`
  * `+ onLanjutKeFormPemesanan(idDesain: String): void`

#### 6. `DesignExtractorModalView` (File: `src/components/ui/DesignExtractorModal.jsx`)
* **Atribut UI:**
  * `- imgUploadedMockup: ImageViewer`
  * `- canvasCropper: CanvasElement`
  * `- sliderTolerance: Slider`
  * `- btnAutoTrim: Button`
  * `- btnExtractWithAI: Button`
  * `- btnApplyTo3D: Button`
* **Method UI:**
  * `+ onAutoTrimClick(): void`
  * `+ onExtractGeminiAIClick(): void`
  * `+ onApplyArtworkToShirt(): void`

#### 7. `OrderFormView` (File: `src/pages/customer/OrderForm.jsx`)
* **Atribut UI:**
  * `- selectModelKaos: Dropdown`
  * `- inputDesignId: InputField` *(Readonly/Auto-fill)*
  * `- radioJenisBahan: RadioGroup` *(Combed 30s / 24s)*
  * `- radioJenisSablon: RadioGroup` *(DTF / Plastisol)*
  * `- tableVariasiUkuran: TableContainer` *(Size S, M, L, XL, XXL & Custom)*
  * `- inputPanjangBadan: InputNumber`
  * `- inputLebarDada: InputNumber`
  * `- txtCatatanPesanan: TextArea`
  * `- lblTotalHarga: TextLabel`
  * `- btnSubmitPesanan: Button`
* **Method UI:**
  * `+ onModelKaosChange(idProduk: String): void`
  * `+ handleAddUkuranRow(size: String, qty: Integer): void`
  * `+ handleCustomBodyDimensions(pb: Float, ld: Float, pl: Float, lb: Float): void`
  * `+ calculateOrderSummary(): void`
  * `+ onSubmitOrder(e: FormEvent): void`

#### 8. `OrderStatusView` (File: `src/pages/customer/OrderStatus.jsx`)
* **Atribut UI:**
  * `- cardOrderList: OrderCardContainer`
  * `- badgeStatusProduksi: StatusBadge`
  * `- btnUploadBuktiBayar: Button`
  * `- btnBukaMayarPayment: Button`
  * `- btnLihatPratinjau3D: Button`
* **Method UI:**
  * `+ onPilihPesanan(orderId: String): void`
  * `+ onUploadBuktiPelunasan(e: Event, orderId: String): void`
  * `+ onOpenMayarModalClick(order: Pesanan): void`
  * `+ onNavigateTo3DPreview(orderId: String): void`

#### 9. `MayarPaymentModalView` (File: `src/components/ui/MayarPaymentModal.jsx`)
* **Atribut UI:**
  * `- modalContainer: Dialog`
  * `- radioSkemaBayar: RadioGroup` *(DP 50% vs Lunas 100%)*
  * `- radioKanalPembayaran: RadioGroup` *(QRIS / VA BCA / VA Mandiri)*
  * `- lblTimerCountdown: TextTimer` *(Hitung mundur 15 menit)*
  * `- qrCodeDisplay: QRCodeImage`
  * `- txtVirtualAccount: ReadonlyField`
  * `- btnSalinVA: Button`
  * `- btnProsesBayar: Button`
* **Method UI:**
  * `+ onSelectPaymentScheme(scheme: String): void`
  * `+ onSelectChannel(channel: String): void`
  * `+ handleCopyVirtualAccount(): void`
  * `+ handleProcessPayment(): void`
  * `+ onPaymentSuccessCallback(result: Object): void`
  * `+ onCloseModal(): void`

#### 10. `AdminDashboardView` (File: `src/pages/admin/AdminDashboard.jsx`)
* **Atribut UI:**
  * `- cardTotalOmzet: MetricCard`
  * `- cardPesananAktif: MetricCard`
  * `- cardPesananSelesai: MetricCard`
  * `- tablePesananTerbaru: Table`
* **Method UI:**
  * `+ renderMetricsSummary(): void`
  * `+ onQuickViewOrder(orderId: String): void`

#### 11. `AdminOrdersView` (File: `src/pages/admin/AdminOrders.jsx`)
* **Atribut UI:**
  * `- tableDataPesanan: DataTable`
  * `- filterStatusDropdown: Dropdown`
  * `- inputSearchOrder: TextField`
  * `- btnLihat3D: Button`
  * `- btnChatWhatsApp: Button`
* **Method UI:**
  * `+ onSearchQueryChange(query: String): void`
  * `+ onFilterStatusChange(status: String): void`
  * `+ onOpen3DPreviewClick(orderId: String): void`
  * `+ onOpenChatWAModalClick(order: Pesanan): void`

#### 12. `AdminDesignPreviewView` (File: `src/pages/admin/AdminDesignPreview.jsx`)
* **Atribut UI:**
  * `- canvas3DInspector: Canvas3D`
  * `- panelInfoArtwork: DetailsPanel`
  * `- btnRotateModel: ControlButtons`
  * `- btnKembaliKePesanan: Button`
* **Method UI:**
  * `+ onLoadDesign3D(idDesain: String): void`
  * `+ onInspectTexture(): void`
  * `+ onBackClick(): void`

#### 13. `AdminOrderStatusView` (File: `src/pages/admin/AdminOrderStatus.jsx`)
* **Atribut UI:**
  * `- selectTahapanProduksi: Dropdown` *(11 Tahapan Produksi Baju)*
  * `- txtCatatanPengerjaan: TextArea`
  * `- checkboxKirimWA: Checkbox`
  * `- btnPerbaruiStatus: Button`
* **Method UI:**
  * `+ onSelectTahapanChange(status: String): void`
  * `+ onSubmitUpdateStatus(orderId: String): void`
  * `+ triggerAutoNotificationWA(order: Pesanan, status: String): void`

#### 14. `AdminPaymentsView` (File: `src/pages/admin/AdminPayments.jsx`)
* **Atribut UI:**
  * `- tablePendingPayments: Table`
  * `- imgBuktiTransferModal: ImageModal`
  * `- txtCatatanVerifikasi: TextField`
  * `- btnKonfirmasiLunas: Button`
  * `- btnTolakPembayaran: Button`
  * `- btnKirimPengingatWA: Button`
* **Method UI:**
  * `+ onViewBuktiTransfer(imgUrl: String): void`
  * `+ onKonfirmasiLunasClick(orderId: String): void`
  * `+ onTolakPembayaranClick(orderId: String): void`
  * `+ onKirimPengingatPelunasanClick(order: Pesanan): void`

#### 15. `AdminCustomersView` (File: `src/pages/admin/AdminCustomers.jsx`)
* **Atribut UI:**
  * `- tableCustomers: DataTable`
  * `- btnToggleStatusAkun: Button`
  * `- btnHubungiWhatsApp: Button`
* **Method UI:**
  * `+ onToggleStatusClick(userId: String, statusSekarang: String): void`
  * `+ onOpenDirectWAClick(phone: String): void`

#### 16. `AdminFinancesView` (File: `src/pages/admin/AdminFinances.jsx`)
* **Atribut UI:**
  * `- cardTotalPendapatan: MetricCard`
  * `- cardTransaksiBerhasil: MetricCard`
  * `- cardMenungguVerifikasi: MetricCard`
  * `- cardRataRataOrder: MetricCard`
  * `- filterTabKeuangan: TabsContainer`
  * `- tableRincianTransaksi: DataTable`
  * `- btnCetakLaporanPDF: Button`
* **Method UI:**
  * `+ onTabFilterChange(status: String): void`
  * `+ onSearchTransaction(query: String): void`
  * `+ onCetakLaporanClick(): void`

---

### B. Rincian Formal Kelas-Kelas Controller (7 Kelas Controller MVC)

Kelas-kelas Controller bertindak sebagai jembatan yang mengeksekusi logika bisnis dan memanipulasi Model data:

1. **`AuthController`**:
   * Menangani autentikasi: `login(email, pass)`, `register(userData)`, `logout()`, `resetPassword(email)`, `updateProfile(data)`.
   * Mengatur sesi pengguna di `currentUser`.
2. **`Desain3DController`**:
   * Mengendalikan parameter 3D: `simpanDesain(data3D)`, `loadDesain(id)`, `updateDecalCoordinates()`, `callGeminiArtworkExtraction()`.
3. **`PemesananController`**:
   * Memvalidasi pesanan konveksi: `validasiMinimal12Pcs()`, `hitungSubtotalUkuran()`, `hitungTotalTagihan()`, `simpanPesananBaru()`.
4. **`PembayaranController`**:
   * Mengelola transaksi: `initMayarSession()`, `prosesSkemaDP()`, `unggahBuktiPelunasan()`, `verifikasiPelunasan()`.
5. **`NotifikasiController`**:
   * Menyiapkan template pesan dan integrasi: `formatNomorWA()`, `kirimPesananDibuat()`, `kirimUpdateStatus()`, `kirimPengingatPelunasan()`.
6. **`AdminOrderController`**:
   * Mengelola operasional pesanan: `getAllOrders()`, `updateStatusTahapan()`, `getDesignPreviewData()`.
7. **`KeuanganController`**:
   * Mengelola data finansial: `hitungOmzetTotal()`, `hitungTransaksiLunas()`, `filterDataKeuangan()`, `generateLaporanPrint()`.

---

### C. Tabel Matriks Pemetaan MVC Lengkap (View ↔ Controller ↔ Model)

| Komponen View (`<<View>>`) | Komponen Controller (`<<Controller>>`) | Komponen Model (`<<Model>>`) | Layanan Eksternal (`<<Service>>`) |
| :--- | :--- | :--- | :--- |
| `LandingPageView` | `PemesananController` | `Produk` | - |
| `LoginView` | `AuthController` | `User`, `Pelanggan`, `Admin` | - |
| `RegisterView` | `AuthController` | `User`, `Pelanggan` | - |
| `ProfileView` | `AuthController` | `User`, `Pelanggan`, `Admin` | - |
| `Design3DEditorView` | `Desain3DController` | `Desain3D`, `Produk` | `ImageProcessor`, Three.js |
| `DesignExtractorModalView` | `Desain3DController` | `Desain3D` | `GeminiAIService`, `ImageProcessor` |
| `OrderFormView` | `PemesananController` | `Pesanan`, `DetailPesanan`, `Produk` | `NotifikasiHelper` |
| `OrderStatusView` | `PemesananController`, `PembayaranController` | `Pesanan`, `Pembayaran` | `NotifikasiHelper` |
| `MayarPaymentModalView` | `PembayaranController` | `Pembayaran`, `Pesanan` | `MayarGatewayService`, `NotifikasiHelper` |
| `AdminDashboardView` | `KeuanganController`, `AdminOrderController` | `Pesanan`, `LaporanKeuangan` | - |
| `AdminOrdersView` | `AdminOrderController` | `Pesanan`, `DetailPesanan`, `Pelanggan` | `NotifikasiHelper` |
| `AdminDesignPreviewView`| `AdminOrderController` | `Desain3D`, `Pesanan` | Three.js |
| `AdminOrderStatusView` | `AdminOrderController`, `NotifikasiController`| `Pesanan` | `NotifikasiHelper` (Fonnte) |
| `AdminPaymentsView` | `PembayaranController`, `NotifikasiController`| `Pembayaran`, `Pesanan` | `NotifikasiHelper` (Fonnte) |
| `AdminCustomersView` | `AuthController` | `Pelanggan`, `User` | - |
| `AdminFinancesView` | `KeuanganController` | `LaporanKeuangan`, `Pesanan`, `Pembayaran` | jsPDF |

---

### D. Diagram Lengkap Arsitektur MVC (Model - View - Controller)

Berikut adalah diagram kelas UML interaktif Mermaid yang memetakan hubungan langsung antara **View $\rightarrow$ Controller $\rightarrow$ Model**:

```mermaid
classDiagram
    direction TB

    %% ==========================================
    %% LAPISAN VIEW / BOUNDARY (UI ANTARMUKA)
    %% ==========================================
    class LoginView {
        <<View>>
        -InputField txtEmail
        -InputField txtPassword
        -Button btnLogin
        +onSubmitLogin()
        +displayLoginError()
    }

    class Design3DEditorView {
        <<View>>
        -Canvas3D canvasThreeJS
        -ColorPicker colorPalette
        -FileUpload fileInputLogo
        -Button btnSimpanDesain
        +handleColorChange()
        +handleLogoUpload()
        +onSimpanDesainClick()
    }

    class OrderFormView {
        <<View>>
        -Dropdown selectModelKaos
        -TableContainer tableVariasiUkuran
        -TextLabel lblTotalHarga
        -Button btnSubmitPesanan
        +handleAddUkuranRow()
        +calculateOrderSummary()
        +onSubmitOrder()
    }

    class OrderStatusView {
        <<View>>
        -OrderCardContainer cardOrderList
        -Button btnUploadBuktiBayar
        -Button btnBukaMayarPayment
        +onUploadBuktiPelunasan()
        +onOpenMayarModalClick()
    }

    class MayarPaymentModalView {
        <<View>>
        -RadioGroup radioSkemaBayar
        -RadioGroup radioKanalPembayaran
        -QRCodeImage qrCodeDisplay
        -Button btnProsesBayar
        +onSelectPaymentScheme()
        +handleProcessPayment()
    }

    class AdminOrdersView {
        <<View>>
        -DataTable tableDataPesanan
        -Button btnLihat3D
        -Button btnPerbaruiStatus
        +onFilterStatusChange()
        +onOpen3DPreviewClick()
    }

    class AdminPaymentsView {
        <<View>>
        -Table tablePendingPayments
        -Button btnKonfirmasiLunas
        -Button btnTolakPembayaran
        +onKonfirmasiLunasClick()
        +onTolakPembayaranClick()
    }

    class AdminFinancesView {
        <<View>>
        -MetricCard cardTotalPendapatan
        -DataTable tableRincianTransaksi
        -Button btnCetakLaporanPDF
        +onTabFilterChange()
        +onCetakLaporanClick()
    }

    %% ==========================================
    %% LAPISAN CONTROLLER / CONTROL (LOGIKA BISNIS)
    %% ==========================================
    class AuthController {
        <<Controller>>
        +login(email, pass)
        +register(userData)
        +updateProfile(data)
    }

    class Desain3DController {
        <<Controller>>
        +simpanDesain(data3D)
        +loadDesain(id)
        +callGeminiArtworkExtraction()
    }

    class PemesananController {
        <<Controller>>
        +validasiMinimal12Pcs()
        +hitungTotalTagihan()
        +simpanPesananBaru()
    }

    class PembayaranController {
        <<Controller>>
        +initMayarSession()
        +prosesSkemaDP()
        +verifikasiPelunasan()
    }

    class AdminOrderController {
        <<Controller>>
        +getAllOrders()
        +updateStatusTahapan()
    }

    class KeuanganController {
        <<Controller>>
        +hitungOmzetTotal()
        +generateLaporanPrint()
    }

    %% ==========================================
    %% LAPISAN MODEL / ENTITY (DATA DOMAIN)
    %% ==========================================
    class User {
        <<Model>>
        -String id_user
        -String email
        -String password
        -String status
    }

    class Desain3D {
        <<Model>>
        -String id_desain
        -String warna_dasar
        -String file_logo
    }

    class Pesanan {
        <<Model>>
        -String id_pesanan
        -Integer total_kuantitas
        -Double total_harga
        -String status_pesanan
    }

    class DetailPesanan {
        <<Model>>
        -String ukuran
        -Integer kuantitas
        -Double subtotal
    }

    class Pembayaran {
        <<Model>>
        -String id_pembayaran
        -Double nominal_bayar
        -String status_pembayaran
    }

    class LaporanKeuangan {
        <<Model>>
        -Double total_pendapatan
        -Integer total_transaksi_berhasil
    }

    %% ==========================================
    %% LAPISAN AKTOR
    %% ==========================================
    class Pelanggan_Actor["«actor»<br>Pelanggan"]
    class Admin_Actor["«actor»<br>Admin"]

    %% ==========================================
    %% 1. RELASI AKTOR KE VIEW (INTERAKSI PENGGUNA)
    %% ==========================================
    Pelanggan_Actor --> LoginView : mengakses login
    Pelanggan_Actor --> Design3DEditorView : mengoperasikan kanvas 3D
    Pelanggan_Actor --> OrderFormView : mengisi formulir pesanan
    Pelanggan_Actor --> OrderStatusView : memantau riwayat pesanan
    Pelanggan_Actor --> MayarPaymentModalView : melakukan pembayaran digital

    Admin_Actor --> LoginView : mengakses login
    Admin_Actor --> AdminOrdersView : mengelola data pesanan
    Admin_Actor --> AdminPaymentsView : memverifikasi bukti pelunasan
    Admin_Actor --> AdminFinancesView : melihat laporan keuangan

    %% ==========================================
    %% 2. RELASI ANTAR-VIEW (NAVIGASI ALUR HALAMAN)
    %% ==========================================
    Design3DEditorView ..> OrderFormView : navigasi (bawa id_desain)
    OrderStatusView ..> MayarPaymentModalView : membuka pop-up modal bayar

    %% ==========================================
    %% 3. RELASI VIEW KE CONTROLLER (MEMANGGIL AKSI)
    %% ==========================================
    LoginView --> AuthController : memanggil aksi login
    Design3DEditorView --> Desain3DController : memanggil aksi simpan desain
    OrderFormView --> PemesananController : memanggil aksi submit pesanan
    OrderStatusView --> PemesananController : membaca status pesanan
    MayarPaymentModalView --> PembayaranController : memanggil proses transaksi
    AdminPaymentsView --> PembayaranController : memanggil verifikasi pelunasan
    AdminOrdersView --> AdminOrderController : memanggil update tahapan
    AdminFinancesView --> KeuanganController : memanggil kalkulasi keuangan

    %% ==========================================
    %% 4. RELASI CONTROLLER KE MODEL (DATA DOMAIN)
    %% ==========================================
    AuthController --> User : memanipulasi & verifikasi akun
    Desain3DController --> Desain3D : menyimpan konfigurasi 3D
    PemesananController --> Pesanan : membuat data pesanan
    Pesanan *-- DetailPesanan : memiliki variasi ukuran (Komposisi)
    PembayaranController --> Pembayaran : mencatat status transaksi
    AdminOrderController --> Pesanan : memperbarui status pengerjaan
    KeuanganController --> LaporanKeuangan : merekapitulasi kas & omzet
    LaporanKeuangan o-- Pesanan : merangkum data pesanan (Agregasi)
    LaporanKeuangan o-- Pembayaran : menghitung arus kas masuk (Agregasi)
```

