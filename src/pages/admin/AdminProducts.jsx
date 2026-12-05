import { useState } from 'react';
import { api } from '../../lib/api';
import { rupiah, useMuat } from '../../lib/format';
import { Isian, Pilihan, Tombol, Dialog, Panel, Pesan, KeadaanMemuat, KeadaanGalat, KeadaanKosong, kelasTombol } from '../../components/dasar';
import { JudulHalaman, Tabel, BarisKeadaan, sel } from '../../components/admin/Tabel';

const kosong = { produk_id: '', jenis_bahan: '', jenis_sablon: '', min_kuantitas: '', maks_kuantitas: '', harga_satuan: '' };

const rentang = (h) => (h.maks_kuantitas ? `${h.min_kuantitas}–${h.maks_kuantitas} pcs` : `${h.min_kuantitas}+ pcs`);

const payload = (f) => ({
  produk_id: Number(f.produk_id),
  jenis_bahan: f.jenis_bahan.trim(),
  jenis_sablon: f.jenis_sablon.trim(),
  min_kuantitas: Number(f.min_kuantitas),
  maks_kuantitas: f.maks_kuantitas === '' ? null : Number(f.maks_kuantitas),
  harga_satuan: Number(f.harga_satuan),
});

const kontrolKecil =
  'block min-h-11 w-full rounded-tombol border border-garis-kuat bg-permukaan px-3 text-[15px] hover:border-tinta';

// Satu baris = satu tier harga untuk kombinasi produk + bahan + sablon.
// Kombinasi tanpa baris harga tidak muncul di form pesanan.
export default function AdminProducts() {
  const { data, memuat, galat, muatUlang } = useMuat(() => api.get('/admin/produk'));
  const produk = data?.data || [];
  const baris = produk.flatMap((p) => p.harga.map((h) => ({ ...h, produk: p })));

  const [idUbah, setIdUbah] = useState(null);
  const [form, setForm] = useState(kosong);
  const [baru, setBaru] = useState(kosong);
  const [hapus, setHapus] = useState(null);
  const [memproses, setMemproses] = useState(false);
  const [galatAksi, setGalatAksi] = useState('');
  const [galatTambah, setGalatTambah] = useState('');

  const ubah = (setter) => (e) => setter((s) => ({ ...s, [e.target.name]: e.target.value }));

  const jalankan = async (aksi, setGalat) => {
    setMemproses(true);
    setGalat('');
    try {
      await aksi();
      await muatUlang();
      return true;
    } catch (err) {
      setGalat(err.message);
      return false;
    } finally {
      setMemproses(false);
    }
  };

  const mulaiUbah = (h) => {
    setIdUbah(h.id);
    setGalatAksi('');
    setForm({ ...h, produk_id: h.produk.id, maks_kuantitas: h.maks_kuantitas ?? '' });
  };

  const simpanUbah = async (e) => {
    e.preventDefault();
    if (await jalankan(() => api.put(`/admin/harga/${idUbah}`, payload(form)), setGalatAksi)) setIdUbah(null);
  };

  const tambah = async (e) => {
    e.preventDefault();
    const isi = { ...baru, produk_id: baru.produk_id || produk[0]?.id };
    if (await jalankan(() => api.post('/admin/harga', payload(isi)), setGalatTambah)) setBaru(kosong);
  };

  const konfirmasiHapus = async () => {
    if (await jalankan(() => api.delete(`/admin/harga/${hapus.id}`), setGalatAksi)) setHapus(null);
  };

  if (memuat && !data) return <><JudulHalaman judul="Produk & harga" /><KeadaanMemuat /></>;
  if (galat) return <><JudulHalaman judul="Produk & harga" /><KeadaanGalat pesan={galat} onCobaLagi={muatUlang} /></>;

  return (
    <>
      <JudulHalaman judul="Produk & harga" keterangan="Harga per pcs dihitung dari total kaos dalam satu pesanan." />

      {galatAksi && !hapus && <Pesan nada="bahaya" className="mb-4">{galatAksi}</Pesan>}

      <form id="form-ubah-harga" onSubmit={simpanUbah} />
      <Tabel kepala={['Produk', 'Bahan', 'Sablon', 'Jumlah', { teks: 'Harga / pcs', kanan: true }, '']}>
        {baris.length === 0 ? (
          <BarisKeadaan kolom={6}>
            <KeadaanKosong judul="Belum ada harga" keterangan="Tambahkan di bawah supaya produk bisa dipesan." />
          </BarisKeadaan>
        ) : (
          baris.map((h) =>
            idUbah === h.id ? (
              <tr key={h.id} className="bg-latar">
                <td className={sel}>
                  <select form="form-ubah-harga" name="produk_id" value={form.produk_id} onChange={ubah(setForm)} aria-label="Produk" className={kontrolKecil}>
                    {produk.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nama_produk}
                      </option>
                    ))}
                  </select>
                </td>
                <td className={sel}>
                  <input form="form-ubah-harga" name="jenis_bahan" required value={form.jenis_bahan} onChange={ubah(setForm)} aria-label="Bahan" className={`${kontrolKecil} min-w-32`} />
                </td>
                <td className={sel}>
                  <input form="form-ubah-harga" name="jenis_sablon" required value={form.jenis_sablon} onChange={ubah(setForm)} aria-label="Sablon" className={`${kontrolKecil} min-w-32`} />
                </td>
                <td className={sel}>
                  <div className="flex items-center gap-1.5">
                    <input form="form-ubah-harga" name="min_kuantitas" type="number" min="1" required value={form.min_kuantitas} onChange={ubah(setForm)} aria-label="Jumlah minimal" className={`${kontrolKecil} w-20`} />
                    <span className="text-tinta-lembut">sampai</span>
                    <input form="form-ubah-harga" name="maks_kuantitas" type="number" min="1" value={form.maks_kuantitas} onChange={ubah(setForm)} aria-label="Jumlah maksimal, kosongkan kalau tanpa batas" placeholder="∞" className={`${kontrolKecil} w-20`} />
                  </div>
                </td>
                <td className={sel}>
                  <input form="form-ubah-harga" name="harga_satuan" type="number" min="1000" required value={form.harga_satuan} onChange={ubah(setForm)} aria-label="Harga per pcs" className={`${kontrolKecil} w-32 text-right`} />
                </td>
                <td className={`${sel} whitespace-nowrap text-right`}>
                  <Tombol type="submit" form="form-ubah-harga" memuat={memproses} teksMemuat="Menyimpan...">
                    Simpan
                  </Tombol>
                  <Tombol varian="teks" onClick={() => setIdUbah(null)}>
                    Batal
                  </Tombol>
                </td>
              </tr>
            ) : (
              <tr key={h.id}>
                <td className={`${sel} whitespace-nowrap`}>{h.produk.nama_produk}</td>
                <td className={sel}>{h.jenis_bahan}</td>
                <td className={sel}>{h.jenis_sablon}</td>
                <td className={`${sel} angka whitespace-nowrap`}>{rentang(h)}</td>
                <td className={`${sel} angka whitespace-nowrap text-right font-semibold`}>{rupiah(h.harga_satuan)}</td>
                <td className="whitespace-nowrap px-4 py-1.5 text-right align-top">
                  <button type="button" onClick={() => mulaiUbah(h)} className={kelasTombol({ varian: 'teks' })} aria-label={`Ubah harga ${h.produk.nama_produk} ${rentang(h)}`}>
                    Ubah
                  </button>
                  <button
                    type="button"
                    onClick={() => setHapus(h)}
                    className="inline-flex min-h-11 items-center px-2 font-semibold text-bahaya underline-offset-4 hover:underline"
                    aria-label={`Hapus harga ${h.produk.nama_produk} ${rentang(h)}`}
                  >
                    Hapus
                  </button>
                </td>
              </tr>
            ),
          )
        )}
      </Tabel>

      <Panel judul="Tambah harga" className="mt-8">
        <form onSubmit={tambah} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Pilihan label="Produk" name="produk_id" value={baru.produk_id || produk[0]?.id || ''} onChange={ubah(setBaru)}>
            {produk.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama_produk}
              </option>
            ))}
          </Pilihan>
          <Isian label="Bahan" name="jenis_bahan" wajib value={baru.jenis_bahan} onChange={ubah(setBaru)} placeholder="Combed 30s" />
          <Isian label="Sablon" name="jenis_sablon" wajib value={baru.jenis_sablon} onChange={ubah(setBaru)} placeholder="Plastisol" />
          <Isian label="Jumlah minimal" name="min_kuantitas" type="number" min="1" wajib value={baru.min_kuantitas} onChange={ubah(setBaru)} />
          <Isian label="Jumlah maksimal" name="maks_kuantitas" type="number" min="1" value={baru.maks_kuantitas} onChange={ubah(setBaru)} keterangan="Kosongkan kalau tanpa batas." />
          <Isian label="Harga per pcs (Rp)" name="harga_satuan" type="number" min="1000" wajib value={baru.harga_satuan} onChange={ubah(setBaru)} />
          {galatTambah && <Pesan nada="bahaya" className="sm:col-span-2 lg:col-span-3">{galatTambah}</Pesan>}
          <div className="sm:col-span-2 lg:col-span-3">
            <Tombol type="submit" memuat={memproses && !idUbah} teksMemuat="Menyimpan..." disabled={produk.length === 0}>
              Tambah harga
            </Tombol>
          </div>
        </form>
      </Panel>

      <Dialog
        terbuka={!!hapus}
        onTutup={() => setHapus(null)}
        judul="Hapus harga ini?"
        keterangan={hapus ? `${hapus.produk.nama_produk}, ${hapus.jenis_bahan}, ${hapus.jenis_sablon}, ${rentang(hapus)}` : undefined}
        aksi={
          <>
            <Tombol varian="kedua" onClick={() => setHapus(null)}>
              Kembali
            </Tombol>
            <Tombol varian="bahaya" memuat={memproses} teksMemuat="Menghapus..." onClick={konfirmasiHapus}>
              Ya, hapus
            </Tombol>
          </>
        }
      >
        {galatAksi ? <Pesan nada="bahaya">{galatAksi}</Pesan> : <p className="text-[15px]">Kombinasi ini tidak bisa dipesan lagi kalau tidak ada harga lain.</p>}
      </Dialog>
    </>
  );
}
