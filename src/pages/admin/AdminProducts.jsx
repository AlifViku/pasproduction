import { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../../lib/api';
import { rupiah, useMuat } from '../../lib/format';
import { Pilihan, Tombol, Dialog, Pesan, KeadaanMemuat, KeadaanGalat, KeadaanKosong, kelasTombol } from '../../components/dasar';
import { JudulHalaman } from '../../components/admin/Tabel';

const RENTANG_BAWAAN = [
  { min: 12, maks: 23 },
  { min: 24, maks: 100 },
  { min: 101, maks: null },
];

const labelRentang = (r) => (r.maks ? `${r.min}–${r.maks} pcs` : `${r.min}+ pcs`);

// Baris harga dari backend dikelompokkan jadi: kombinasi (bahan + sablon) → rentang jumlah → harga per model.
function kelompokkan(produk) {
  const grup = new Map();
  for (const p of produk) {
    for (const h of p.harga) {
      const kunci = `${h.jenis_bahan}|${h.jenis_sablon}`;
      if (!grup.has(kunci)) grup.set(kunci, { bahan: h.jenis_bahan, sablon: h.jenis_sablon, rentang: new Map() });
      const r = grup.get(kunci).rentang;
      const kunciR = `${h.min_kuantitas}-${h.maks_kuantitas ?? ''}`;
      if (!r.has(kunciR)) r.set(kunciR, { min: h.min_kuantitas, maks: h.maks_kuantitas, harga: {} });
      r.get(kunciR).harga[p.id] = h.harga_satuan;
    }
  }
  return [...grup.values()].map((g) => ({ ...g, rentang: [...g.rentang.values()].sort((a, b) => a.min - b.min) }));
}

const inputKecil =
  'block min-h-11 w-full min-w-0 rounded-tombol border border-garis-kuat bg-permukaan px-3 text-[15px] hover:border-tinta';

// Daftar bahan atau sablon: tambah nama baru, hapus yang tidak dipakai di harga.
function DaftarNama({ jenis, judul, items, onBerubah }) {
  const [nama, setNama] = useState('');
  const [menyimpan, setMenyimpan] = useState(false);
  const [galat, setGalat] = useState('');

  const tambah = async (e) => {
    e.preventDefault();
    setMenyimpan(true);
    setGalat('');
    try {
      await api.post(`/admin/${jenis}`, { nama });
      setNama('');
      onBerubah();
    } catch (err) {
      setGalat(err.message);
    } finally {
      setMenyimpan(false);
    }
  };

  const hapus = async (item) => {
    setGalat('');
    try {
      await api.delete(`/admin/${jenis}/${item.id}`);
      onBerubah();
    } catch (err) {
      setGalat(err.message);
    }
  };

  return (
    <section className="rounded-panel border border-garis bg-permukaan p-5">
      <h2 className="font-bold">{judul}</h2>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-tinta-lembut">Belum ada.</p>
      ) : (
        <ul className="mt-2 divide-y divide-garis">
          {items.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 py-1">
              <span className="text-[15px]">{item.nama}</span>
              <button
                type="button"
                onClick={() => hapus(item)}
                aria-label={`Hapus ${item.nama}`}
                className="-mr-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-tombol text-tinta-lembut hover:bg-bahaya-latar hover:text-bahaya"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={tambah} className="mt-3 flex gap-2">
        <input
          value={nama}
          onChange={(e) => setNama(e.target.value)}
          required
          maxLength={100}
          placeholder={jenis === 'bahan' ? 'Contoh: Cotton Combed 24s' : 'Contoh: DTF'}
          aria-label={`${judul} baru`}
          className={`${inputKecil} flex-1`}
        />
        <Tombol type="submit" varian="kedua" memuat={menyimpan} teksMemuat="...">
          Tambah
        </Tombol>
      </form>
      {galat && <p className="mt-2 text-sm font-medium text-bahaya">{galat}</p>}
    </section>
  );
}

// awal = null (kombinasi baru) atau kombinasi yang diubah. rentangAwal dipakai untuk kombinasi baru.
function FormKombinasi({ produk, daftarBahan, daftarSablon, awal, rentangAwal, onBatal, onTersimpan }) {
  const [bahan, setBahan] = useState(awal?.bahan ?? daftarBahan[0]?.nama ?? '');
  const [sablon, setSablon] = useState(awal?.sablon ?? daftarSablon[0]?.nama ?? '');
  const [rentang, setRentang] = useState(() =>
    (awal?.rentang ?? rentangAwal ?? RENTANG_BAWAAN).map((r) => ({
      min: String(r.min),
      maks: r.maks == null ? '' : String(r.maks),
      harga: Object.fromEntries(produk.map((p) => [p.id, r.harga?.[p.id] != null ? String(Math.round(r.harga[p.id])) : ''])),
    })),
  );
  const [menyimpan, setMenyimpan] = useState(false);
  const [galat, setGalat] = useState('');

  const ubahRentang = (i, isi) => setRentang((rs) => rs.map((r, j) => (j === i ? { ...r, ...isi } : r)));

  const simpan = async (e) => {
    e.preventDefault();
    setMenyimpan(true);
    setGalat('');
    try {
      await api.put('/admin/harga-kombinasi', {
        lama: awal ? { jenis_bahan: awal.bahan, jenis_sablon: awal.sablon } : null,
        jenis_bahan: bahan,
        jenis_sablon: sablon,
        tier: rentang.map((r) => ({
          min_kuantitas: Number(r.min),
          maks_kuantitas: r.maks === '' ? null : Number(r.maks),
          harga: Object.fromEntries(Object.entries(r.harga).map(([id, v]) => [id, v === '' ? null : Number(v)])),
        })),
      });
      onTersimpan();
    } catch (err) {
      setGalat(err.message);
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <form onSubmit={simpan}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Pilihan label="Bahan" wajib value={bahan} onChange={(e) => setBahan(e.target.value)}>
          {daftarBahan.map((b) => (
            <option key={b.id} value={b.nama}>
              {b.nama}
            </option>
          ))}
        </Pilihan>
        <Pilihan label="Sablon" wajib value={sablon} onChange={(e) => setSablon(e.target.value)}>
          {daftarSablon.map((b) => (
            <option key={b.id} value={b.nama}>
              {b.nama}
            </option>
          ))}
        </Pilihan>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-semibold">Harga per kaos</legend>
        <p className="text-sm text-tinta-lembut">Kosongkan harga kalau model itu tidak dijual.</p>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[34rem] text-left text-[15px]">
            <thead className="text-sm text-tinta-lembut">
              <tr>
                <th scope="col" className="pb-2 pr-2 font-semibold">Dari (pcs)</th>
                <th scope="col" className="pb-2 pr-2 font-semibold">Sampai</th>
                {produk.map((p) => (
                  <th key={p.id} scope="col" className="pb-2 pr-2 font-semibold">
                    {p.nama_produk} (Rp)
                  </th>
                ))}
                <th scope="col" className="pb-2">
                  <span className="sr-only">Hapus</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rentang.map((r, i) => (
                <tr key={i}>
                  <td className="py-1 pr-2">
                    <input type="number" min="1" required value={r.min} onChange={(e) => ubahRentang(i, { min: e.target.value })} aria-label={`Jumlah minimal baris ${i + 1}`} className={`${inputKecil} angka w-20`} />
                  </td>
                  <td className="py-1 pr-2">
                    <input type="number" min="1" value={r.maks} onChange={(e) => ubahRentang(i, { maks: e.target.value })} placeholder="∞" aria-label={`Jumlah maksimal baris ${i + 1}, kosongkan kalau tanpa batas`} className={`${inputKecil} angka w-20`} />
                  </td>
                  {produk.map((p) => (
                    <td key={p.id} className="py-1 pr-2">
                      <input
                        type="number"
                        min="1000"
                        step="500"
                        value={r.harga[p.id]}
                        onChange={(e) => ubahRentang(i, { harga: { ...r.harga, [p.id]: e.target.value } })}
                        aria-label={`Harga ${p.nama_produk} baris ${i + 1}`}
                        className={`${inputKecil} angka`}
                      />
                    </td>
                  ))}
                  <td className="py-1">
                    <button
                      type="button"
                      onClick={() => setRentang((rs) => rs.filter((_, j) => j !== i))}
                      disabled={rentang.length === 1}
                      aria-label={`Hapus baris ${i + 1}`}
                      className="inline-flex h-11 w-11 items-center justify-center rounded-tombol text-tinta-lembut hover:bg-bahaya-latar hover:text-bahaya disabled:opacity-40 disabled:hover:bg-transparent"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <button
          type="button"
          onClick={() => setRentang((rs) => [...rs, { min: '', maks: '', harga: Object.fromEntries(produk.map((p) => [p.id, ''])) }])}
          className={kelasTombol({ varian: 'teks', className: '-ml-2 mt-1' })}
        >
          Tambah rentang
        </button>
      </fieldset>

      {galat && <Pesan nada="bahaya" className="mt-3">{galat}</Pesan>}

      <div className="mt-5 flex flex-wrap justify-end gap-2 border-t border-garis pt-4">
        <Tombol varian="kedua" onClick={onBatal}>
          Batal
        </Tombol>
        <Tombol type="submit" memuat={menyimpan} teksMemuat="Menyimpan...">
          Simpan harga
        </Tombol>
      </div>
    </form>
  );
}

function KartuKombinasi({ g, produk, onUbah, onHapus }) {
  return (
    <section className="rounded-panel border border-garis bg-permukaan">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-garis px-5 py-3">
        <h2 className="font-bold">
          {g.bahan} <span className="font-medium text-tinta-lembut">·</span> {g.sablon}
        </h2>
        <div className="-mr-2 flex">
          <button type="button" onClick={onUbah} className={kelasTombol({ varian: 'teks' })}>
            Ubah
          </button>
          <button type="button" onClick={onHapus} className="inline-flex min-h-11 items-center px-2 font-semibold text-bahaya underline-offset-4 hover:underline">
            Hapus
          </button>
        </div>
      </header>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[15px]">
          <thead className="text-sm text-tinta-lembut">
            <tr>
              <th scope="col" className="px-5 pb-1 pt-3 font-semibold">
                Jumlah
              </th>
              {produk.map((p) => (
                <th key={p.id} scope="col" className="whitespace-nowrap px-5 pb-1 pt-3 text-right font-semibold">
                  {p.nama_produk}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {g.rentang.map((r) => (
              <tr key={`${r.min}-${r.maks}`} className="border-t border-garis first:border-t-0">
                <td className="angka whitespace-nowrap px-5 py-2.5">{labelRentang(r)}</td>
                {produk.map((p) => (
                  <td key={p.id} className="angka whitespace-nowrap px-5 py-2.5 text-right font-semibold">
                    {r.harga[p.id] != null ? rupiah(r.harga[p.id]) : <span className="font-normal text-tinta-lembut">Tidak dijual</span>}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// Harga per kaos dikelompokkan per kombinasi bahan + sablon, seperti daftar harga dari pemilik konveksi.
// Kombinasi tanpa harga tidak muncul di form pesanan pelanggan.
export default function AdminProducts() {
  const { data, memuat, galat, muatUlang } = useMuat(() => Promise.all([api.get('/admin/produk'), api.get('/admin/bahan-sablon')]));
  const produk = data?.[0].data || [];
  const daftarBahan = data?.[1].bahan || [];
  const daftarSablon = data?.[1].sablon || [];
  const bisaTambah = produk.length > 0 && daftarBahan.length > 0 && daftarSablon.length > 0;
  const grup = kelompokkan(produk);

  // null = tertutup; { awal: null } = tambah; { awal: kombinasi } = ubah.
  const [form, setForm] = useState(null);
  const [hapus, setHapus] = useState(null);
  const [menghapus, setMenghapus] = useState(false);
  const [galatHapus, setGalatHapus] = useState('');

  const konfirmasiHapus = async () => {
    setMenghapus(true);
    setGalatHapus('');
    try {
      await api.delete('/admin/harga-kombinasi', { jenis_bahan: hapus.bahan, jenis_sablon: hapus.sablon });
      setHapus(null);
      muatUlang();
    } catch (err) {
      setGalatHapus(err.message);
    } finally {
      setMenghapus(false);
    }
  };

  const tombolTambah = <Tombol onClick={() => setForm({ awal: null })}>Tambah kombinasi</Tombol>;

  return (
    <>
      <JudulHalaman judul="Harga" keterangan="Per kaos, menurut jumlah pesanan." aksi={data && bisaTambah && tombolTambah} />

      {memuat && !data ? (
        <KeadaanMemuat />
      ) : galat ? (
        <KeadaanGalat pesan={galat} onCobaLagi={muatUlang} />
      ) : (
        <div className="space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <DaftarNama jenis="bahan" judul="Bahan" items={daftarBahan} onBerubah={muatUlang} />
            <DaftarNama jenis="sablon" judul="Sablon" items={daftarSablon} onBerubah={muatUlang} />
          </div>

          {grup.length === 0 && (
            <KeadaanKosong
              judul="Belum ada harga"
              keterangan={bisaTambah ? 'Tambahkan supaya kaos bisa dipesan.' : 'Isi daftar bahan dan sablon dulu.'}
              aksi={bisaTambah && tombolTambah}
            />
          )}
          {grup.map((g) => (
            <KartuKombinasi key={`${g.bahan}|${g.sablon}`} g={g} produk={produk} onUbah={() => setForm({ awal: g })} onHapus={() => setHapus(g)} />
          ))}
        </div>
      )}

      <Dialog terbuka={!!form} onTutup={() => setForm(null)} judul={form?.awal ? 'Ubah harga' : 'Tambah kombinasi'} lebar="max-w-3xl">
        {form && (
          <FormKombinasi
            key={form.awal ? `${form.awal.bahan}|${form.awal.sablon}` : 'baru'}
            produk={produk}
            daftarBahan={daftarBahan}
            daftarSablon={daftarSablon}
            awal={form.awal}
            // Kombinasi baru memakai rentang jumlah yang sudah biasa dipakai, harganya dikosongkan.
            rentangAwal={grup[0]?.rentang.map(({ min, maks }) => ({ min, maks }))}
            onBatal={() => setForm(null)}
            onTersimpan={() => {
              setForm(null);
              muatUlang();
            }}
          />
        )}
      </Dialog>

      <Dialog
        terbuka={!!hapus}
        onTutup={() => setHapus(null)}
        judul={hapus ? `Hapus ${hapus.bahan} · ${hapus.sablon}?` : ''}
        keterangan="Semua harganya ikut terhapus dan kombinasi ini tidak bisa dipesan lagi."
        aksi={
          <>
            <Tombol varian="kedua" onClick={() => setHapus(null)}>
              Kembali
            </Tombol>
            <Tombol varian="bahaya" memuat={menghapus} teksMemuat="Menghapus..." onClick={konfirmasiHapus}>
              Ya, hapus
            </Tombol>
          </>
        }
      >
        {galatHapus && <Pesan nada="bahaya">{galatHapus}</Pesan>}
      </Dialog>
    </>
  );
}
