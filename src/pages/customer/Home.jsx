import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import fotoHero from '../../assets/hero-sablon.jpg';
import { api } from '../../lib/api';
import { rupiah, useMuat } from '../../lib/format';
import { useStore } from '../../store/useStore';
import { TautanTombol, KeadaanMemuat, KeadaanGalat, KeadaanKosong, Muncul, kelasTombol } from '../../components/dasar';

const LABEL_LENGAN = { short: 'Lengan pendek', long: 'Lengan panjang' };

const LANGKAH = [
  { judul: 'Rancang', isi: 'Atur warna, gambar, dan tulisan di kaos 3D.' },
  { judul: 'Pesan', isi: 'Pilih lengan, jumlah, dan ukuran.' },
  { judul: 'Bayar', isi: 'DP 50% atau langsung lunas.' },
  { judul: 'Pantau', isi: 'Kabar status produksi dikirim ke WhatsApp.' },
];

function labelRentang(min, maks) {
  return maks ? `${min} sampai ${maks} pcs` : `${min} pcs ke atas`;
}

// Satu tabel per kombinasi bahan dan sablon. Baris = rentang jumlah, kolom = produk.
function susunTabelHarga(produk) {
  const kelompok = new Map();
  produk.forEach((p) => {
    p.harga.forEach((h) => {
      const kunci = `${h.jenis_bahan}|${h.jenis_sablon}`;
      if (!kelompok.has(kunci)) kelompok.set(kunci, { bahan: h.jenis_bahan, sablon: h.jenis_sablon, produk: [], rentang: new Map() });
      const k = kelompok.get(kunci);
      if (!k.produk.some((x) => x.id === p.id)) k.produk.push(p);
      const kunciRentang = `${h.min_kuantitas}-${h.maks_kuantitas ?? ''}`;
      if (!k.rentang.has(kunciRentang)) k.rentang.set(kunciRentang, { min: h.min_kuantitas, maks: h.maks_kuantitas, harga: {} });
      k.rentang.get(kunciRentang).harga[p.id] = h.harga_satuan;
    });
  });
  return [...kelompok.values()].map((k) => ({
    ...k,
    rentang: [...k.rentang.values()].sort((a, b) => a.min - b.min),
  }));
}

function TabelHarga({ tabel }) {
  return (
    <div className="overflow-x-auto rounded-panel border border-garis bg-permukaan">
      <table className="w-full min-w-[19rem] text-left text-[15px] [&_td]:px-4 [&_th]:px-4 sm:[&_td]:px-5 sm:[&_th]:px-5">
        <caption className="px-4 pt-5 text-left text-sm text-tinta-lembut sm:px-5">
          {tabel.bahan}, {tabel.sablon}
        </caption>
        <thead>
          <tr className="border-b border-garis">
            <th scope="col" className="py-3 font-semibold">
              Jumlah
            </th>
            {tabel.produk.map((p) => (
              <th key={p.id} scope="col" className="py-3 text-right font-semibold">
                {LABEL_LENGAN[p.tipe_lengan] ?? p.nama_produk}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-garis">
          {tabel.rentang.map((r) => (
            <tr key={`${r.min}-${r.maks}`}>
              <th scope="row" className="py-3.5 font-medium">
                {labelRentang(r.min, r.maks)}
              </th>
              {tabel.produk.map((p) => (
                <td key={p.id} className="angka py-3.5 text-right font-bold">
                  {r.harga[p.id] != null ? rupiah(r.harga[p.id]) : <span className="font-normal text-tinta-lembut">Belum ada</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Home() {
  const currentUser = useStore((s) => s.currentUser);
  const location = useLocation();
  const { data: katalog, memuat, galat, muatUlang } = useMuat(() => api.get('/katalog'));

  // Link /#harga dari halaman lain: setelah landing dirender, gulir ke bagian yang dituju.
  useEffect(() => {
    if (!location.hash) return;
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [location.hash, katalog]);

  const aksiUtama =
    currentUser?.role === 'admin'
      ? { ke: '/admin', teks: 'Buka panel admin' }
      : currentUser
        ? { ke: '/design', teks: 'Buka editor desain' }
        : { ke: '/register', teks: 'Mulai rancang kaos' };

  const tabelHarga = katalog ? susunTabelHarga(katalog.produk) : [];

  // Fakta di hero diambil dari katalog, jadi ikut berubah kalau admin mengubah harga.
  const semuaHarga = katalog ? katalog.produk.flatMap((p) => p.harga.map((h) => h.harga_satuan)) : [];
  const fakta = katalog
    ? [
        semuaHarga.length ? ['harga per kaos mulai', rupiah(Math.min(...semuaHarga))] : null,
        ['minimal pesan', `${katalog.min_kuantitas} pcs`],
        katalog.ukuran.length ? ['ukuran', `${katalog.ukuran[0]}–${katalog.ukuran.at(-1)}`] : null,
      ].filter(Boolean)
    : [];

  return (
    <div>
      {/* Pembuka: latar putih flat, foto proses sablon di kanan. Warna brand hanya di tombol. */}
      <section className="bg-permukaan">
        {/* pt ekstra karena navbar menempel transparan di atas hero. */}
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-28 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:pb-20 lg:pt-32">
          <div>
            <h1 className="text-[2.75rem] font-extrabold leading-[1.05] sm:text-6xl">Rancang kaosnya, kami yang produksi.</h1>
            <p className="mt-6 max-w-md text-lg text-tinta-lembut">Desain di editor 3D, pesan, lalu pantau sampai kaosnya jadi.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <TautanTombol to={aksiUtama.ke} ukuran="besar">
                {aksiUtama.teks}
              </TautanTombol>
              <a href="#harga" className={kelasTombol({ varian: 'kedua', ukuran: 'besar' })}>
                Lihat harga
              </a>
            </div>

            {fakta.length > 0 && (
              <dl className="mt-12 grid grid-cols-3 gap-5 border-t border-garis pt-6 sm:gap-10">
                {fakta.map(([istilah, nilai]) => (
                  <div key={istilah} className="flex flex-col-reverse gap-1">
                    <dt className="text-sm text-tinta-lembut">{istilah}</dt>
                    <dd className="angka text-xl font-extrabold sm:text-2xl">{nilai}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <figure>
            <div className="relative">
              <img
                src={fotoHero}
                alt="Tangan menarik rakel di atas screen saat menyablon kaos"
                width="1280"
                height="691"
                className="aspect-[4/3] w-full rounded-panel object-cover lg:aspect-[4/5]"
              />
              <p className="absolute bottom-4 left-4 right-4 max-w-xs rounded-panel border border-garis bg-permukaan px-4 py-3 text-[15px] shadow-melayang sm:right-auto">
                <span className="block font-semibold">Pesanan bisa dipantau</span>
                <span className="text-tinta-lembut">Kabar status produksi dikirim ke WhatsApp.</span>
              </p>
            </div>
            <figcaption className="mt-2 text-xs text-tinta-redup">
              Foto:{' '}
              <a href="https://commons.wikimedia.org/wiki/File:Sablon_Kaos_Limpung.jpg" className="underline underline-offset-2 hover:decoration-2">
                LimpungEditor
              </a>
              , CC BY-SA 4.0
            </figcaption>
          </figure>
        </div>
      </section>

      {/* Harga */}
      <section id="harga" className="scroll-mt-20 border-t border-garis bg-permukaan">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 sm:px-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:py-24">
          <div>
            <Muncul as="h2" className="text-3xl font-extrabold sm:text-4xl">
              Harga per kaos
            </Muncul>
            <Muncul as="p" jeda={150} className="mt-3 text-tinta-lembut">
              Makin banyak yang dipesan, makin murah per kaosnya.
            </Muncul>
          </div>

          <Muncul jeda={300} className="grid gap-6">
            {memuat && !katalog ? (
              <KeadaanMemuat teks="Memuat daftar harga..." className="rounded-panel border border-garis" />
            ) : galat ? (
              <KeadaanGalat judul="Daftar harga gagal dimuat" pesan={galat} onCobaLagi={muatUlang} />
            ) : tabelHarga.length === 0 ? (
              <KeadaanKosong judul="Harga belum diatur" keterangan="Admin belum memasukkan harga produk." />
            ) : (
              tabelHarga.map((t) => <TabelHarga key={`${t.bahan}|${t.sablon}`} tabel={t} />)
            )}
          </Muncul>
        </div>
      </section>

      {/* Cara pesan */}
      <section id="cara-pesan" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-20 sm:px-8 lg:py-24">
        <Muncul>
          <h2 className="text-3xl font-extrabold sm:text-4xl">Cara pesan</h2>
        </Muncul>
        <ol className="mt-10 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {LANGKAH.map((l, i) => (
            <Muncul as="li" key={l.judul} jeda={150 + i * 150} className="border-t-2 border-tinta py-5">
              <span aria-hidden="true" className="angka text-3xl font-extrabold text-brand-tua">
                {String(i + 1).padStart(2, '0')}
              </span>
              <h3 className="mt-2 text-xl font-bold">{l.judul}</h3>
              <p className="mt-1 text-tinta-lembut">{l.isi}</p>
            </Muncul>
          ))}
        </ol>
        <Muncul as="p" jeda={800} className="mt-8 text-tinta-lembut">
          <strong className="font-semibold text-tinta">Sudah punya desain?</strong> Unggah gambarnya di editor dan tempel ke kaos 3D.
        </Muncul>
      </section>

      {/* Penutup */}
      <section className="di-gelap latar-brand text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 py-16 sm:px-8 md:flex-row md:items-center lg:py-20">
          <Muncul as="h2" className="text-3xl font-extrabold sm:text-4xl">
            Desainnya bisa disimpan dulu.
          </Muncul>
          <Muncul jeda={200}>
            <TautanTombol to={aksiUtama.ke} varian="terang" ukuran="besar">
              {aksiUtama.teks}
            </TautanTombol>
          </Muncul>
        </div>
      </section>
    </div>
  );
}
