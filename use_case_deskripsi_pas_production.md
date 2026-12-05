# Dokumentasi Resmi 18 Deskripsi Use Case
## Sistem Informasi Konveksi Baju Custom 3D - PAS Production
**Program Studi Teknik Informatika - Universitas Komputer Indonesia**

---

### Pengantar Sub-bab Deskripsi Use Case
Deskripsi *use case* berfungsi sebagai penjelasan komprehensif untuk setiap *use case* yang telah diidentifikasi pada Use Case Diagram. Pembuatan deskripsi ini ditujukan agar alur interaksi yang terbangun antara aktor (Pelanggan, Admin, Fonnte, Mayar) dan sistem dapat tergambar secara jelas, terstruktur, dan terukur. Berikut ini merupakan rincian pemaparan deskripsi untuk tiap-tiap *use case* (Tabel 3.27 s.d. Tabel 3.44):

---

### 1. Deskripsi Use Case Melihat Landing Page

Tabel 3.27 menyajikan Deskripsi Use Case Melihat Landing Page. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara pelanggan dengan sistem pada use case tersebut.

**Tabel 3.27 Deskripsi Use Case Melihat Landing Page**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Melihat Landing Page |
| **Deskripsi:** | Pelanggan mengakses halaman utama website yang berisikan informasi layanan konveksi baju custom PAS Production. |
| **Prakondisi:** | Pelanggan membuka aplikasi web melalui browser. |
| **Pascakondisi:** | Halaman landing page berhasil diakses dan ditampilkan kepada pelanggan. |
| **Kondisi Eror:** | Halaman landing page tidak dapat dimuat oleh sistem. |
| **Status sistem ketika terjadi eror:** | Sistem tidak berhasil menampilkan halaman landing page kepada pelanggan. |
| **Aktor:** | Pelanggan |
| **Pemicu:** | Pelanggan mengakses URL aplikasi web melalui website. |
| **Proses Standar:** | 1. Pelanggan mengakses URL aplikasi web melalui website.<br>2. Sistem menerima permintaan dan memuat halaman landing page.<br>3. Halaman landing page berhasil dan dapat dilihat oleh pelanggan. |
| **Proses Alternatif:** | **2’>** Sistem mengalami kendala teknis seperti koneksi terputus atau server down.<br>**3’>** Sistem menampilkan pemberitahuan bahwa halaman gagal dimuat. |

---

### 2. Deskripsi Use Case Melakukan Register

Tabel 3.28 menyajikan Deskripsi Use Case Melakukan Register. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara pelanggan dengan sistem pada use case tersebut.

**Tabel 3.28 Deskripsi Use Case Melakukan Register**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Melakukan Register |
| **Deskripsi:** | Pelanggan baru dapat membuat akun melalui halaman registrasi dengan mengisi data diri seperti nama, email, password, nomor HP, dan alamat. |
| **Prakondisi:** | Pelanggan belum memiliki akun dan membuka halaman registrasi. |
| **Pascakondisi:** | Akun pelanggan berhasil dibuat. |
| **Kondisi Eror:** | Proses pendaftaran tidak berhasil dikarenakan email sudah terdaftar atau terdapat isian data yang tidak sesuai. |
| **Status sistem ketika terjadi eror:** | Sistem tidak berhasil membuat akun baru untuk pelanggan. |
| **Aktor:** | Pelanggan |
| **Pemicu:** | Pelanggan memilih opsi “Register” dan mengisi form registrasi yang tersedia. |
| **Proses Standar:** | 1. Pelanggan mengakses halaman registrasi.<br>2. Pelanggan melengkapi form registrasi data diri yang diminta.<br>3. Pelanggan menekan tombol “Daftar Sekarang”.<br>4. Sistem memvalidasi data input termasuk format isian dan pengecekan keunikan email.<br>5. Sistem menyimpan data pelanggan ke dalam database.<br>6. Sistem mengarahkan pelanggan ke halaman dashboard. |
| **Proses Alternatif:** | **4’>** Format data tidak valid atau email sudah terdaftar.<br>**5’>** Sistem menolak proses registrasi dan menampilkan pemberitahuan kesalahan. |

---

### 3. Deskripsi Use Case Melakukan Login

Tabel 3.29 menyajikan Deskripsi Use Case Melakukan Login. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara pelanggan dan admin dengan sistem pada use case tersebut.

**Tabel 3.29 Deskripsi Use Case Melakukan Login**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Melakukan Login |
| **Deskripsi:** | Pelanggan atau Admin dapat masuk ke dalam sistem dengan menggunakan akun yang telah terdaftar. |
| **Prakondisi:** | Akun telah terdaftar dalam sistem. |
| **Pascakondisi:** | Pengguna dan admin berhasil masuk ke halaman dashboard masing-masing. |
| **Kondisi Eror:** | Email atau Password salah, atau akun sedang dinonaktifkan. |
| **Status sistem ketika terjadi eror:** | Sistem menampilkan pesan kesalahan sehingga proses masuk tidak dapat dilanjutkan. |
| **Aktor:** | Pelanggan, Admin |
| **Pemicu:** | Pelanggan atau Admin ingin mengakses sistem. |
| **Proses Standar:** | 1. Pelanggan/Admin mengakses halaman masuk.<br>2. Pelanggan/Admin mengisi email dan password.<br>3. Pelanggan/Admin menekan tombol “Login”.<br>4. Sistem memverifikasi data pada database.<br>5. Sistem memeriksa status keaktifan akun pengguna.<br>6. Sistem menampilkan halaman dashboard yang sesuai berdasarkan perannya (Pelanggan dan Admin). |
| **Proses Alternatif:** | **4’>** Email atau Password tidak sesuai, sistem menampilkan pesan kesalahan bahwa email atau password salah.<br>**5’>** Status akun pengguna berstatus nonaktif, sistem menampilkan pesan bahwa akun sedang dinonaktifkan. |

---

### 4. Deskripsi Use Case Melakukan Logout

Tabel 3.30 menyajikan Deskripsi Use Case Melakukan Logout. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara pelanggan dan admin dengan sistem pada use case tersebut.

**Tabel 3.30 Deskripsi Use Case Melakukan Logout**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Melakukan Logout |
| **Deskripsi:** | Pelanggan atau Admin dapat keluar dari sesi sistem untuk mengakhiri akses akun. |
| **Prakondisi:** | Pelanggan atau admin telah berhasil masuk ke dalam sistem. |
| **Pascakondisi:** | Sesi pengguna berakhir dan pengguna diarahkan ke halaman login atau utama. |
| **Kondisi Eror:** | Proses logout gagal karena gangguan sesi sistem. |
| **Status sistem ketika terjadi eror:** | Sistem gagal mengakhiri sesi pengguna. |
| **Aktor:** | Pelanggan, Admin |
| **Pemicu:** | Pelanggan, Admin memilih opsi logout. |
| **Proses Standar:** | 1. Pelanggan/Admin menekan tombol “Logout”.<br>2. Sistem mengakhiri sesi login pengguna yang bersangkutan.<br>3. Sistem menghapus data sesi yang tersimpan.<br>4. Sistem mengarahkan pengguna ke halaman login atau utama. |
| **Proses Alternatif:** | **2’>** Sistem mengalami gangguan saat mengakhiri sesi.<br>**3’>** Sistem menampilkan pesan kesalahan dan sesi tetap aktif. |

---

### 5. Deskripsi Use Case Melakukan Reset Password

Tabel 3.31 menyajikan Deskripsi Use Case Melakukan Reset Password. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara pelanggan dengan sistem pada use case tersebut.

**Tabel 3.31 Deskripsi Use Case Melakukan Reset Password**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Melakukan Reset Password |
| **Deskripsi:** | Pelanggan dapat mengatur ulang (reset) kata sandi akun jika mengalami kendala lupa password. |
| **Prakondisi:** | Pelanggan membuka halaman lupa password. |
| **Pascakondisi:** | Link verifikasi reset dikirimkan ke email pelanggan. |
| **Kondisi Eror:** | Email tidak terdaftar di sistem. |
| **Status sistem ketika terjadi eror:** | Sistem gagal memproses permintaan reset kata sandi dan menampilkan pesan kesalahan. |
| **Aktor:** | Pelanggan |
| **Pemicu:** | Pelanggan tidak dapat login dan memilih opsi “lupa password”. |
| **Proses Standar:** | 1. Pelanggan mengakses halaman “lupa password”.<br>2. Pelanggan mengisi email akun yang terdaftar.<br>3. Sistem memverifikasi email.<br>4. Sistem mengirimkan link reset ke email pelanggan. |
| **Proses Alternatif:** | **3’>** Email tidak terdaftar di dalam sistem.<br>**4’>** Sistem menghentikan proses pengiriman dan menampilkan pesan kesalahan bahwa email tidak dikenali. |

---

### 6. Deskripsi Use Case Mengelola Profil

Tabel 3.32 menyajikan Deskripsi Use Case Mengelola Profil. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara pelanggan dan admin dengan sistem pada use case tersebut.

**Tabel 3.32 Deskripsi Use Case Mengelola Profil**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Mengelola Profil |
| **Deskripsi:** | Pelanggan atau admin dapat melihat serta memperbarui informasi profil pribadi masing-masing. |
| **Prakondisi:** | Pelanggan atau admin telah berhasil masuk ke dalam sistem. |
| **Pascakondisi:** | Data profil pengguna berhasil diperbarui dan perubahan tersimpan di sistem. |
| **Kondisi Eror:** | Pembaruan profil gagal karena terdapat format isian data tidak valid atau terjadi kendala sistem. |
| **Status sistem ketika terjadi eror:** | Sistem menampilkan pesan kesalahan dan perubahan data profil tidak disimpan. |
| **Aktor:** | Pelanggan, Admin |
| **Pemicu:** | Pelanggan atau Admin memilih menu “Edit Profil”. |
| **Proses Standar:** | 1. Pelanggan/Admin membuka halaman profil.<br>2. Pengguna mengubah informasi data yang diinginkan.<br>3. Pelanggan/Admin menekan tombol “Simpan Perubahan”.<br>4. Sistem memvalidasi data yang diinputkan.<br>5. Sistem menyimpan data baru tersebut ke database. |
| **Proses Alternatif:** | **4’>** Data yang diinputkan tidak valid.<br>**5’>** Sistem membatalkan proses penyimpanan dan menampilkan pesan kesalahan. |

---

### 7. Deskripsi Use Case Merancang Baju Custom 3D

Tabel 3.33 menyajikan Deskripsi Use Case Merancang Baju Custom 3D. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara pelanggan dengan sistem pada use case tersebut.

**Tabel 3.33 Deskripsi Use Case Merancang Baju Custom 3D**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Merancang Baju Custom 3D |
| **Deskripsi:** | Pelanggan dapat merancang desain baju custom secara visual interaktif 3D secara mandiri. |
| **Prakondisi:** | Pelanggan telah berhasil masuk ke dalam sistem. |
| **Pascakondisi:** | Desain baju custom 3D berhasil disimpan. |
| **Kondisi Eror:** | Sistem mengalami kendala teknis saat menyimpan data desain 3D. |
| **Status sistem ketika terjadi eror:** | Sistem gagal menyimpan data desain baju custom 3D dan menampilkan pesan kesalahan. |
| **Aktor:** | Pelanggan |
| **Pemicu:** | Pelanggan memilih menu “Desain 3D”. |
| **Proses Standar:** | 1. Pelanggan membuka halaman Desain 3D.<br>2. Pelanggan memilih model baju yang diinginkan.<br>3. Pelanggan merancang model baju visual interaktif 3D.<br>4. Pelanggan menekan tombol “Simpan Desain”.<br>5. Sistem menyimpan data desain 3D di database. |
| **Proses Alternatif:** | **5’>** Sistem menampilkan pesan kesalahan bahwa desain gagal disimpan. |

---

### 8. Deskripsi Use Case Melakukan Pemesanan Baju Custom

Tabel 3.34 menyajikan Deskripsi Use Case Melakukan Pemesanan Baju Custom. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara pelanggan dengan sistem pada use case tersebut.

**Tabel 3.34 Deskripsi Use Case Melakukan Pemesanan Baju Custom**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Melakukan Pemesanan Baju Custom |
| **Deskripsi:** | Pelanggan melakukan pemesanan baju custom melalui sistem. |
| **Prakondisi:** | Pelanggan telah berhasil login dan telah menyimpan desain baju 3D. |
| **Pascakondisi:** | Data pemesanan berhasil tersimpan di sistem. |
| **Kondisi Eror:** | Pemesanan gagal karena data formulir tidak lengkap atau tidak valid. |
| **Status sistem ketika terjadi eror:** | Sistem gagal memproses pemesanan dan menampilkan pesan kesalahan. |
| **Aktor:** | Pelanggan |
| **Pemicu:** | Pelanggan memilih desain 3D yang telah disimpan untuk dipesan. |
| **Proses Standar:** | 1. Pelanggan membuka halaman formulir pemesanan.<br>2. Pelanggan melengkapi data pemesanan.<br>3. Pelanggan menekan tombol “Buat Pesanan”.<br>4. Sistem menyimpan data pesanan ke dalam database. |
| **Proses Alternatif:** | **3’>** Data formulir pemesanan belum lengkap.<br>**4’>** Sistem menolak pemesanan dan menampilkan pesan kesalahan. |

---

### 9. Deskripsi Use Case Melihat Riwayat Pemesanan

Tabel 3.35 menyajikan Deskripsi Use Case Melihat Riwayat Pemesanan. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara pelanggan dengan sistem pada use case tersebut.

**Tabel 3.35 Deskripsi Use Case Melihat Riwayat Pemesanan**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Melihat Riwayat Pemesanan |
| **Deskripsi:** | Pelanggan dapat melihat daftar pemesanan yang telah dilakukan. |
| **Prakondisi:** | Pelanggan telah berhasil masuk ke dalam sistem dan memiliki data pemesanan. |
| **Pascakondisi:** | Sistem menampilkan seluruh daftar riwayat pemesanan pelanggan. |
| **Kondisi Eror:** | Sistem mengalami kendala koneksi atau gagal memuat riwayat pemesanan. |
| **Status sistem ketika terjadi eror:** | Sistem gagal memuat informasi dan menampilkan pesan kesalahan. |
| **Aktor:** | Pelanggan |
| **Pemicu:** | Pelanggan memilih menu “Riwayat Pesanan”. |
| **Proses Standar:** | 1. Pelanggan membuka halaman riwayat pemesanan.<br>2. Sistem menampilkan riwayat pesanan sesuai dengan akun pengguna. |
| **Proses Alternatif:** | **2’>** Terjadi kendala saat memuat data, sistem menampilkan pesan bahwa data riwayat pesanan tidak dapat ditampilkan. |

---

### 10. Deskripsi Use Case Melihat Detail Pemesanan

Tabel 3.36 menyajikan Deskripsi Use Case Melihat Detail Pemesanan. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara pelanggan dengan sistem pada use case tersebut.

**Tabel 3.36 Deskripsi Use Case Melihat Detail Pemesanan**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Melihat Detail Pemesanan |
| **Deskripsi:** | Pelanggan melihat detail spesifikasi lengkap dari pesanan baju custom yang telah dilakukan. |
| **Prakondisi:** | Pelanggan telah berhasil login ke sistem dan memiliki data pesanan. |
| **Pascakondisi:** | Sistem menampilkan halaman informasi detail lengkap dari pesanan yang dipilih. |
| **Kondisi Eror:** | Sistem mengalami kendala koneksi atau gagal memuat data detail pesanan. |
| **Status sistem ketika terjadi eror:** | Sistem gagal memuat informasi dan menampilkan pesan kesalahan. |
| **Aktor:** | Pelanggan |
| **Pemicu:** | Pelanggan memilih pesanan pada daftar riwayat pesanan. |
| **Proses Standar:** | 1. Pelanggan memilih data pesanan yang ingin dilihat detailnya.<br>2. Sistem memuat dan menampilkan detail lengkap pesanan. |
| **Proses Alternatif:** | **2’>** Terjadi kendala saat memuat data, sistem menampilkan pesan bahwa detail pesanan tidak dapat ditampilkan. |

---

### 11. Deskripsi Use Case Mengirimkan Notifikasi

Tabel 3.37 menyajikan Deskripsi Use Case Mengirimkan Notifikasi. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara sistem dengan Fonnte dan pelanggan pada use case tersebut.

**Tabel 3.37 Deskripsi Use Case Mengirimkan Notifikasi**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Mengirimkan Notifikasi |
| **Deskripsi:** | Fonnte mengirim pesan WhatsApp otomatis ke pelanggan terkait perkembangan status pesanan dan pengingat pelunasan. |
| **Prakondisi:** | Pelanggan memiliki pesanan dan nomor telepon yang terdaftar di sistem. |
| **Pascakondisi:** | Notifikasi status pesanan atau pengingat pelunasan berhasil diterima di WhatsApp pelanggan. |
| **Kondisi Eror:** | Pesan notifikasi gagal terkirim ke WhatsApp pelanggan. |
| **Status sistem ketika terjadi eror:** | Sistem mencatat log kesalahan dan notifikasi tidak terkirim. |
| **Aktor:** | Pelanggan dan Fonnte |
| **Pemicu:** | Terjadi pembaruan status pesanan atau pengiriman pengingat pelunasan. |
| **Proses Standar:** | 1. Sistem menyiapkan isi pesan (status pesanan / sisa tagihan) dan nomor telepon pelanggan.<br>2. Sistem mengirim data pesan ke layanan Fonnte melalui API.<br>3. Fonnte meneruskan pesan ke nomor WhatsApp pelanggan.<br>4. Pelanggan menerima notifikasi di aplikasi WhatsApp. |
| **Proses Alternatif:** | **2’>** Sistem gagal terhubung ke API Fonnte atau nomor WhatsApp tidak valid.<br>**3’>** Sistem mencatat log kesalahan dan pesan tidak terkirim. |

---

### 12. Deskripsi Use Case Menampilkan Pembayaran Mayar

Tabel 3.38 menyajikan Deskripsi Use Case Menampilkan Pembayaran Mayar. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara sistem dengan Mayar dan Pelanggan pada use case tersebut.

**Tabel 3.38 Deskripsi Use Case Menampilkan Pembayaran Mayar**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Menampilkan Pembayaran Mayar |
| **Deskripsi:** | Mayar menampilkan antarmuka pembayaran digital untuk transaksi pemesanan baju custom. |
| **Prakondisi:** | Pelanggan memiliki pesanan baju custom berstatus menunggu pembayaran. |
| **Pascakondisi:** | Transaksi pembayaran berhasil diselesaikan dan status pesanan diperbarui. |
| **Kondisi Eror:** | Pembayaran dibatalkan atau batas waktu pembayaran habis. |
| **Status sistem ketika terjadi eror:** | Sistem membatalkan proses dan status pesanan tidak berubah. |
| **Aktor:** | Mayar dan Pelanggan |
| **Pemicu:** | Pelanggan menekan tombol “Bayar Sekarang”. |
| **Proses Standar:** | 1. Pelanggan menekan tombol bayar sekarang.<br>2. Sistem menampilkan halaman pembayaran digital yang terintegrasi dengan layanan Mayar.<br>3. Pelanggan memilih membayar uang muka (DP) atau melunasi seluruh biaya pesanan.<br>4. Pelanggan melakukan pembayaran digital.<br>5. Mayar memverifikasi pembayaran secara otomatis dan sistem memperbarui status pesanan. |
| **Proses Alternatif:** | **4’>** Pelanggan membatalkan pembayaran atau batas waktu pembayaran habis.<br>**5’>** Sistem membatalkan proses dan status pesanan tetap menunggu pembayaran. |

---

### 13. Deskripsi Use Case Melihat Data Pemesanan

Tabel 3.39 menyajikan Deskripsi Use Case Melihat Data Pemesanan. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara admin dengan sistem pada use case tersebut.

**Tabel 3.39 Deskripsi Use Case Melihat Data Pemesanan**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Melihat Data Pemesanan |
| **Deskripsi:** | Admin dapat melihat semua data pemesanan yang dilakukan pelanggan. |
| **Prakondisi:** | Admin telah berhasil masuk ke dalam sistem. |
| **Pascakondisi:** | Sistem berhasil menampilkan daftar seluruh data pemesanan. |
| **Kondisi Eror:** | Terjadi gangguan pada database sehingga data pemesanan tidak dapat diambil. |
| **Status sistem ketika terjadi eror:** | Sistem gagal menyajikan daftar data pemesanan dan menampilkan pesan kesalahan. |
| **Aktor:** | Admin |
| **Pemicu:** | Admin memilih menu “Data Pemesanan”. |
| **Proses Standar:** | 1. Admin membuka halaman data pemesanan.<br>2. Sistem mengambil data pemesanan dari database.<br>3. Sistem menampilkan daftar seluruh data pemesanan. |
| **Proses Alternatif:** | **2’>** Sistem mengalami kendala saat mengambil data dari database.<br>**3’>** Sistem menampilkan pesan kesalahan bahwa data pemesanan tidak dapat ditampilkan. |

---

### 14. Deskripsi Use Case Memeriksa Desain Baju 3D

Tabel 3.40 menyajikan Deskripsi Use Case Memeriksa Desain Baju 3D. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara admin dengan sistem pada use case tersebut.

**Tabel 3.40 Deskripsi Use Case Memeriksa Desain Baju 3D**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Memeriksa Desain Baju 3D |
| **Deskripsi:** | Admin dapat melihat dan memeriksa pratinjau rancangan visual baju 3D hasil pesanan pelanggan. |
| **Prakondisi:** | Admin telah membuka halaman data pemesanan dan pesanan yang dipilih memiliki data desain 3D. |
| **Pascakondisi:** | Pratinjau desain baju 3D milik pelanggan ditampilkan kepada Admin. |
| **Kondisi Eror:** | Pratinjau desain 3D gagal ditampilkan karena data desain tidak ditemukan. |
| **Status sistem ketika terjadi eror:** | Sistem gagal menampilkan pratinjau desain baju 3D. |
| **Aktor:** | Admin |
| **Pemicu:** | Admin menekan tombol “Lihat Desain 3D” pada salah satu data pesanan. |
| **Proses Standar:** | 1. Admin menekan tombol “Lihat Desain 3D” pada pesanan yang dipilih.<br>2. Sistem mengambil data desain 3D terkait pesanan tersebut dari database.<br>3. Sistem menampilkan halaman pratinjau rancangan baju 3D. |
| **Proses Alternatif:** | **2’>** Data desain 3D untuk pesanan tersebut tidak ditemukan di database.<br>**3’>** Sistem menampilkan pesan bahwa data desain tidak tersedia. |

---

### 15. Deskripsi Use Case Memperbarui Status Pesanan

Tabel 3.41 menyajikan Deskripsi Use Case Memperbarui Status Pesanan. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara admin dengan sistem pada use case tersebut.

**Tabel 3.41 Deskripsi Use Case Memperbarui Status Pesanan**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Memperbarui Status Pesanan |
| **Deskripsi:** | Admin dapat memperbarui tahapan progress pengerjaan pesanan pelanggan. |
| **Prakondisi:** | Admin telah membuka halaman data pemesanan dan pesanan berstatus aktif (sedang diproses). |
| **Pascakondisi:** | Status pesanan berhasil diperbarui dan sistem pengiriman notifikasi otomatis ke WhatsApp pelanggan. |
| **Kondisi Eror:** | Pembaruan status pesanan gagal. |
| **Status sistem ketika terjadi eror:** | Sistem gagal menyimpan perubahan status pesanan. |
| **Aktor:** | Admin |
| **Pemicu:** | Admin memilih status baru pada baris pesanan yang ingin diperbarui. |
| **Proses Standar:** | 1. Admin membuka halaman data pemesanan.<br>2. Admin memilih status pengerjaan terbaru pada pesanan yang bersangkutan.<br>3. Sistem menyimpan perubahan status pesanan.<br>4. Sistem secara otomatis mengirimkan notifikasi perkembangan status ke WhatsApp pelanggan melalui integrasi Fonnte. |
| **Proses Alternatif:** | **3’>** Sistem gagal menyimpan perubahan status pesanan.<br>**4’>** Sistem menampilkan pesan kesalahan dan status pesanan tidak berubah. |

---

### 16. Deskripsi Use Case Mengonfirmasi Pelunasan Pembayaran

Tabel 3.42 menyajikan Deskripsi Use Case Mengonfirmasi Pelunasan Pembayaran. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara admin dengan sistem pada use case tersebut.

**Tabel 3.42 Deskripsi Use Case Mengonfirmasi Pelunasan Pembayaran**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Mengonfirmasi Pelunasan Pembayaran |
| **Deskripsi:** | Admin dapat memeriksa dan mengonfirmasi pelunasan sisa pembayaran pesanan pelanggan. |
| **Prakondisi:** | Admin telah masuk ke sistem dan terdapat pesanan menunggu konfirmasi pelunasan. |
| **Pascakondisi:** | Status pembayaran menjadi lunas. |
| **Kondisi Eror:** | Konfirmasi pelunasan gagal diproses sistem. |
| **Status sistem ketika terjadi eror:** | Sistem gagal memperbarui status pembayaran. |
| **Aktor:** | Admin |
| **Pemicu:** | Admin membuka menu “Verifikasi Pembayaran”. |
| **Proses Standar:** | 1. Admin membuka halaman verifikasi pembayaran.<br>2. Sistem menampilkan daftar pesanan yang menunggu pelunasan.<br>3. Admin memeriksa data pembayaran pesanan terpilih.<br>4. Admin menekan tombol “Konfirmasi/Terima”.<br>5. Sistem mengubah status pembayaran menjadi lunas.<br>6. Sistem mengirim notifikasi konfirmasi ke WhatsApp pelanggan secara otomatis yang terintegrasi dengan Fonnte. |
| **Proses Alternatif:** | **4’>** Admin menekan tombol “Tolak” karena data pembayaran tidak sesuai.<br>**5’>** Sistem membatalkan pelunasan. |

---

### 17. Deskripsi Use Case Mengelola Data Akun Pelanggan

Tabel 3.43 menyajikan Deskripsi Use Case Mengelola Data Akun Pelanggan. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara admin dengan sistem pada use case tersebut.

**Tabel 3.43 Deskripsi Use Case Mengelola Data Akun Pelanggan**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Mengelola Data Akun Pelanggan |
| **Deskripsi:** | Admin dapat melihat daftar akun pelanggan serta mengubah status akun (aktif/nonaktif). |
| **Prakondisi:** | Admin telah berhasil masuk ke sistem. |
| **Pascakondisi:** | Data pelanggan ditampilkan dan perubahan status akun berhasil disimpan. |
| **Kondisi Eror:** | Terjadi gangguan saat memuat data atau menyimpan perubahan status akun. |
| **Status sistem ketika terjadi eror:** | Sistem menampilkan pesan kesalahan dan status akun pelanggan tidak berubah. |
| **Aktor:** | Admin |
| **Pemicu:** | Admin memilih menu “Data Customer”. |
| **Proses Standar:** | 1. Admin membuka menu “Data Customer”.<br>2. Sistem menampilkan daftar seluruh akun pelanggan dari database.<br>3. Admin memilih pelanggan dan menekan tombol “Ubah Status”.<br>4. Admin mengonfirmasi perubahan status akun.<br>5. Sistem menyimpan status baru akun ke database. |
| **Proses Alternatif:** | **4’>** Admin membatalkan konfirmasi perubahan status akun.<br>**5’>** Sistem membatalkan proses dan status akun tidak berubah. |

---

### 18. Deskripsi Use Case Melihat Data Keuangan

Tabel 3.44 menyajikan Deskripsi Use Case Melihat Data Keuangan. Tabel ini memaparkan secara detail alur interaksi yang terjadi antara admin dengan sistem pada use case tersebut.

**Tabel 3.44 Deskripsi Use Case Melihat Data Keuangan**

| Elemen | Keterangan |
| :--- | :--- |
| **Nama:** | Melihat Data Keuangan |
| **Deskripsi:** | Admin dapat melihat laporan dan data keuangan. |
| **Prakondisi:** | Admin telah masuk ke dalam sistem. |
| **Pascakondisi:** | Sistem menampilkan data keuangan dan rincian transaksi pemesanan secara lengkap. |
| **Kondisi Eror:** | Terjadi gangguan saat mengambil data transaksi keuangan dari database. |
| **Status sistem ketika terjadi eror:** | Sistem menampilkan pesan bahwa data keuangan tidak dapat dimuat. |
| **Aktor:** | Admin |
| **Pemicu:** | Admin membuka menu “Data Keuangan”. |
| **Proses Standar:** | 1. Admin membuka menu data keuangan.<br>2. Sistem mengambil data transaksi keuangan dari database.<br>3. Sistem menampilkan ringkasan dan rincian data keuangan. |
| **Proses Alternatif:** | **2’>** Sistem gagal mengambil data dari database.<br>**3’>** Sistem menampilkan pesan bahwa data keuangan tidak dapat ditampilkan. |
