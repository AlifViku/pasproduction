import { useState } from 'react';
import {
  Tombol,
  TautanTombol,
  Isian,
  Pilihan,
  IsianPanjang,
  Panel,
  LabelStatus,
  Pesan,
  KeadaanKosong,
  KeadaanMemuat,
  KeadaanGalat,
  Dialog,
  Logo,
} from '../../components/dasar';

// Halaman khusus development untuk memeriksa komponen dasar. Tidak ikut ke build produksi.

const STATUS_PESANAN = [
  'Menunggu Pembayaran',
  'Pembayaran Diterima',
  'Desain Direview',
  'Pemotongan Kain',
  'Sablon/Bordir',
  'Penjahitan',
  'Quality Control',
  'Siap Dikirim',
  'Selesai',
  'Dibatalkan',
];
const STATUS_PEMBAYARAN = ['Menunggu Pembayaran', 'Menunggu Verifikasi', 'Lunas', 'Ditolak'];

function Bagian({ judul, children }) {
  return (
    <section className="py-8">
      <h2 className="mb-4 text-xl font-bold">{judul}</h2>
      {children}
    </section>
  );
}

export default function KatalogKomponen() {
  const [dialogTerbuka, setDialogTerbuka] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const [email, setEmail] = useState('');
  const emailSalah = email !== '' && !email.includes('@');

  const [memuatUlang, setMemuatUlang] = useState(false);

  const cobaMemuat = () => {
    setMemuat(true);
    setTimeout(() => setMemuat(false), 1500);
  };

  const cobaMuatUlang = () => {
    setMemuatUlang(true);
    setTimeout(() => setMemuatUlang(false), 1500);
  };

  return (
    <div className="min-h-screen bg-latar">
      <header className="border-b border-garis bg-permukaan">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 px-4 py-2 sm:px-8">
          <Logo />
          <span className="text-sm text-tinta-lembut">Katalog komponen (khusus development)</span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pb-16 sm:px-8">
        <h1 className="pt-10 text-3xl font-extrabold sm:text-4xl">Komponen dasar</h1>
        <p className="mt-2 max-w-2xl text-tinta-lembut">
          Semua komponen di <code>src/components/dasar</code>. Arah dan alasan tiap token ada di <code>DESIGN.md</code>.
        </p>

        <Bagian judul="Tombol">
          <div className="flex flex-wrap items-center gap-3">
            <Tombol>Simpan desain</Tombol>
            <Tombol varian="kedua">Lihat pratinjau</Tombol>
            <Tombol varian="teks">Batal</Tombol>
            <Tombol varian="bahaya">Tolak bukti transfer</Tombol>
            <Tombol disabled>Nonaktif</Tombol>
            <Tombol memuat={memuat} teksMemuat="Menyimpan..." onClick={cobaMemuat}>
              Coba keadaan memuat
            </Tombol>
            <TautanTombol to="/" varian="kedua">
              Ke beranda
            </TautanTombol>
          </div>
        </Bagian>

        <hr className="garis-jahitan" />

        <Bagian judul="Isian">
          <div className="grid gap-5 sm:grid-cols-2">
            <Isian
              label="Email"
              type="email"
              placeholder="nama@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              galat={emailSalah ? 'Format email belum benar, harus ada tanda @.' : undefined}
              wajib
            />
            <Isian label="Jumlah kaos" type="number" min={12} keterangan="Minimal 12 pcs per pesanan." />
            <Pilihan label="Lengan">
              <option>Pendek</option>
              <option>Panjang</option>
            </Pilihan>
            <Isian label="Nonaktif" value="Tidak bisa diubah" disabled readOnly />
            <IsianPanjang label="Catatan untuk admin" placeholder="Misalnya posisi sablon atau warna tinta" className="sm:col-span-2" />
          </div>
        </Bagian>

        <hr className="garis-jahitan" />

        <Bagian judul="Label status">
          <p className="mb-2 text-sm text-tinta-lembut">Status pesanan</p>
          <div className="flex flex-wrap gap-2">
            {STATUS_PESANAN.map((s) => (
              <LabelStatus key={s} status={s} />
            ))}
          </div>
          <p className="mb-2 mt-5 text-sm text-tinta-lembut">Status pembayaran</p>
          <div className="flex flex-wrap gap-2">
            {STATUS_PEMBAYARAN.map((s) => (
              <LabelStatus key={s} status={s} />
            ))}
          </div>
        </Bagian>

        <hr className="garis-jahitan" />

        <Bagian judul="Pesan">
          <div className="grid gap-3">
            <Pesan nada="info">Info rekening belum diisi admin.</Pesan>
            <Pesan nada="sukses" judul="Desain tersimpan">Desainnya bisa dipilih waktu mengisi form pesanan.</Pesan>
            <Pesan nada="peringatan">Pesanan ini belum dibayar, jadi belum bisa masuk produksi.</Pesan>
            <Pesan nada="bahaya" judul="Gagal masuk">Email atau password salah.</Pesan>
          </div>
        </Bagian>

        <hr className="garis-jahitan" />

        <Bagian judul="Panel dan keadaan data">
          <div className="grid gap-6 lg:grid-cols-2">
            <Panel judul="Keadaan kosong" keterangan="Belum ada data">
              <KeadaanKosong
                judul="Belum ada pesanan"
                keterangan="Pesananmu muncul di sini setelah form pesanan dikirim."
                aksi={<TautanTombol to="/order">Buat pesanan</TautanTombol>}
              />
            </Panel>
            <Panel judul="Keadaan memuat">
              <KeadaanMemuat teks="Memuat riwayat pesanan..." />
            </Panel>
            <Panel judul="Keadaan galat" keterangan="Coba muat lagi menampilkan keadaan memuat sebentar." className="lg:col-span-2">
              {memuatUlang ? (
                <KeadaanMemuat teks="Memuat ulang..." />
              ) : (
                <KeadaanGalat
                  pesan="Server backend tidak menjawab. Pastikan php artisan serve masih jalan."
                  onCobaLagi={cobaMuatUlang}
                />
              )}
            </Panel>
          </div>
        </Bagian>

        <hr className="garis-jahitan" />

        <Bagian judul="Dialog">
          <Tombol varian="kedua" onClick={() => setDialogTerbuka(true)}>
            Buka dialog
          </Tombol>
          <Dialog
            terbuka={dialogTerbuka}
            onTutup={() => setDialogTerbuka(false)}
            judul="Batalkan pesanan?"
            keterangan="Pesanan yang dibatalkan tidak bisa dikembalikan."
            aksi={
              <>
                <Tombol varian="teks" onClick={() => setDialogTerbuka(false)}>
                  Kembali
                </Tombol>
                <Tombol varian="bahaya" onClick={() => setDialogTerbuka(false)}>
                  Ya, batalkan
                </Tombol>
              </>
            }
          >
            <p className="text-sm">Tekan Escape, klik di luar kotak, atau tombol silang untuk menutup.</p>
          </Dialog>
        </Bagian>
      </main>
    </div>
  );
}
