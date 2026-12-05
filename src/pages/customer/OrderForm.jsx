import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Check, Shirt } from 'lucide-react';
import { api, urlAset } from '../../lib/api';
import { rupiah, tanggal, labelUkuran, useMuat } from '../../lib/format';
import { Panel, Isian, Pilihan, Tombol, Pesan, KeadaanGalat, KeadaanMemuat, kelasTombol } from '../../components/dasar';
import DialogUkuran from '../../components/ui/DialogUkuran';

const unik = (arr) => [...new Set(arr)];
const LABEL_LENGAN = { short: 'Lengan pendek', long: 'Lengan panjang' };
const UKURAN_CUSTOM_KOSONG = { panjang_badan: '', lebar_dada: '', panjang_lengan: '', lebar_bahu: '' };
const LABEL_CUSTOM = {
  panjang_badan: 'Panjang badan',
  lebar_dada: 'Lebar dada',
  panjang_lengan: 'Panjang lengan',
  lebar_bahu: 'Lebar bahu',
};

// Setiap navigasi ke /order (menu, "Pesan lagi", atau dari editor) membuat form baru, jadi isi lama tidak tertinggal.
export default function OrderForm() {
  const { key } = useLocation();
  return <FormPesanan key={key} />;
}

function FormPesanan() {
  const { state } = useLocation();
  // Dari tombol "Pesan lagi" di riwayat: desain, bahan, sablon, dan ukuran pesanan lama ikut terisi.
  const ulang = state?.ulang ?? null;
  const currentUser = useStore((s) => s.currentUser);
  const navigate = useNavigate();

  const { data: katalog, memuat: memuatKatalog, galat: galatKatalog, muatUlang } = useMuat(() => api.get('/katalog'));
  const { data: desainSaya } = useMuat(() => api.get('/desain'));
  const produk = katalog?.produk || [];
  // Pilihan desain: semua draft, ditambah desain dari pesanan lama kalau datang lewat "Pesan lagi".
  const daftarDesain = (desainSaya?.data || []).filter((d) => d.status === 'draf' || (ulang && String(d.id) === String(state.designId)));
  const minKuantitas = katalog?.min_kuantitas || 12;

  const [desainId, setDesainId] = useState(state?.designId ? String(state.designId) : '');
  const [bahan, setBahan] = useState(ulang?.jenis_bahan ?? '');
  const [sablon, setSablon] = useState(ulang?.jenis_sablon ?? '');
  const [mengirim, setMengirim] = useState(false);
  const [galatKirim, setGalatKirim] = useState('');

  const [items, setItems] = useState(() => (ulang?.items ?? []).map((item, i) => ({ ...item, key: `ulang-${i}` })));
  const [tipeUkuran, setTipeUkuran] = useState('standard');
  const [ukuran, setUkuran] = useState('L');
  const [ukuranCustom, setUkuranCustom] = useState(UKURAN_CUSTOM_KOSONG);
  const [jumlah, setJumlah] = useState(1);
  const [galatItem, setGalatItem] = useState('');
  const [langkah, setLangkah] = useState(0);
  const [lihatPanduan, setLihatPanduan] = useState(false);
  const [galatLangkah, setGalatLangkah] = useState('');

  // Model kaos selalu mengikuti desain (lengan pendek/panjang dipilih di awal editor), tidak bisa diganti di sini.
  // Sebelum desain dipilih, bahan dan sablon memakai produk pertama hanya untuk estimasi.
  const desainAktif = daftarDesain.find((d) => String(d.id) === desainId);
  const produkSesuaiDesain = desainAktif && produk.find((p) => p.tipe_lengan === desainAktif.tipe_lengan);
  const produkAktif = produkSesuaiDesain || produk[0];

  // Pilihan bahan dan sablon hanya dari kombinasi yang sudah diberi harga oleh admin.
  const tierProduk = produkAktif?.harga || [];
  const pilihanBahan = unik(tierProduk.map((h) => h.jenis_bahan));
  const bahanAktif = pilihanBahan.includes(bahan) ? bahan : pilihanBahan[0] || '';
  const pilihanSablon = unik(tierProduk.filter((h) => h.jenis_bahan === bahanAktif).map((h) => h.jenis_sablon));
  const sablonAktif = pilihanSablon.includes(sablon) ? sablon : pilihanSablon[0] || '';

  const totalKuantitas = items.reduce((n, i) => n + i.kuantitas, 0);
  const kurang = Math.max(0, minKuantitas - totalKuantitas);

  // Tier ditentukan dari total kuantitas; sebelum minimal tercapai, estimasi memakai tier terendah. Harga final dihitung backend.
  const qtyTier = Math.max(minKuantitas, totalKuantitas);
  const hargaSatuan =
    tierProduk.find(
      (h) =>
        h.jenis_bahan === bahanAktif &&
        h.jenis_sablon === sablonAktif &&
        qtyTier >= h.min_kuantitas &&
        (h.maks_kuantitas === null || qtyTier <= h.maks_kuantitas),
    )?.harga_satuan || 0;

  const tambahItem = () => {
    if (tipeUkuran === 'custom' && Object.values(ukuranCustom).some((v) => !v)) {
      setGalatItem('Lengkapi keempat ukuran custom.');
      return;
    }
    if (!(jumlah >= 1)) {
      setGalatItem('Jumlah minimal 1.');
      return;
    }
    setGalatItem('');
    const item =
      tipeUkuran === 'standard'
        ? { key: Date.now(), tipe_ukuran: 'standard', ukuran, kuantitas: jumlah }
        : {
            key: Date.now(),
            tipe_ukuran: 'custom',
            ...Object.fromEntries(Object.entries(ukuranCustom).map(([k, v]) => [k, Number(v)])),
            kuantitas: jumlah,
          };
    setItems([...items, item]);
    setJumlah(1);
    if (tipeUkuran === 'custom') setUkuranCustom(UKURAN_CUSTOM_KOSONG);
  };

  // Syarat tiap langkah sebelum boleh lanjut; pesan dipakai juga untuk tombol Buat pesanan.
  const masalahLangkah = (i) => {
    if (i === 0) {
      if (produk.length === 0) return 'Belum ada produk yang punya harga. Hubungi admin.';
      if (!desainId) return 'Pilih desain dulu.';
      if (!produkSesuaiDesain) return 'Model desain ini belum punya harga. Hubungi admin.';
    }
    if (i === 1) {
      if (items.length === 0) return 'Tambahkan minimal satu ukuran.';
      if (kurang > 0) return `Minimal ${minKuantitas} pcs, kurang ${kurang} lagi.`;
    }
    return '';
  };

  const keLangkah = (tujuan) => {
    for (let i = 0; i < tujuan; i++) {
      const masalah = masalahLangkah(i);
      if (masalah) {
        setLangkah(i);
        setGalatLangkah(masalah);
        return;
      }
    }
    setGalatLangkah('');
    setLangkah(tujuan);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const kirim = async () => {
    setGalatKirim('');
    setMengirim(true);
    try {
      await api.post('/pesanan', {
        produk_id: produkAktif.id,
        desain_id: Number(desainId),
        jenis_bahan: bahanAktif,
        jenis_sablon: sablonAktif,
        items: items.map(({ key: _key, ...item }) => item),
      });
      navigate('/status');
    } catch (err) {
      setGalatKirim(err.message);
    } finally {
      setMengirim(false);
    }
  };

  if (memuatKatalog) return <KeadaanMemuat teks="Memuat katalog..." className="py-24" />;
  if (galatKatalog) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-8">
        <KeadaanGalat pesan={galatKatalog} onCobaLagi={muatUlang} />
      </div>
    );
  }

  const terakhir = LANGKAH.length - 1;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 lg:py-14">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Buat pesanan</h1>

      <Stepper langkah={langkah} onPilih={keLangkah} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (langkah < terakhir) keLangkah(langkah + 1);
        }}
        className="mt-8 grid gap-6 lg:grid-cols-[1fr_20rem] lg:items-start"
      >
        <div>
          {langkah === 0 && (
            <Panel judul="Produk">
              {produk.length === 0 ? (
                <Pesan nada="peringatan">Belum ada produk yang punya harga. Hubungi admin.</Pesan>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Pilihan label="Desain" wajib value={desainId} onChange={(e) => setDesainId(e.target.value)}>
                      <option value="">Pilih desain</option>
                      {daftarDesain.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.nama || `Desain #${d.id}`} · {LABEL_LENGAN[d.tipe_lengan] ?? 'Kaos'} ·{' '}
                          {d.status === 'draf' ? tanggal(d.diubah_pada || d.dibuat_pada) : `dari ${ulang.kode}`}
                        </option>
                      ))}
                    </Pilihan>
                    <Link to="/design" className={`${kelasTombol({ varian: 'teks' })} mt-1 -ml-2`}>
                      Buat desain baru
                    </Link>
                  </div>
                  <Isian
                    label="Model"
                    value={produkSesuaiDesain?.nama_produk ?? ''}
                    placeholder={desainAktif ? 'Belum ada harga untuk model ini' : 'Pilih desain dulu'}
                    readOnly
                    keterangan="Mengikuti desain."
                  />
                  <Pilihan label="Bahan" value={bahanAktif} onChange={(e) => setBahan(e.target.value)}>
                    {pilihanBahan.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </Pilihan>
                  <Pilihan label="Sablon" value={sablonAktif} onChange={(e) => setSablon(e.target.value)}>
                    {pilihanSablon.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </Pilihan>
                </div>
              )}
            </Panel>
          )}

          {langkah === 1 && (
            <Panel
              judul="Ukuran dan jumlah"
              keterangan={`Minimal ${minKuantitas} pcs total.`}
              aksi={
                <button type="button" onClick={() => setLihatPanduan(true)} className={kelasTombol({ varian: 'teks', className: '-mr-2' })}>
                  Lihat panduan ukuran
                </button>
              }
            >
              <fieldset>
                <legend className="sr-only">Jenis ukuran</legend>
                <div className="flex flex-wrap gap-x-6 gap-y-2">
                  {[
                    ['standard', 'Standar'],
                    ['custom', 'Custom (cm)'],
                  ].map(([nilai, label]) => (
                    <label key={nilai} className="inline-flex min-h-11 items-center gap-2 font-semibold">
                      <input
                        type="radio"
                        name="tipe-ukuran"
                        checked={tipeUkuran === nilai}
                        onChange={() => setTipeUkuran(nilai)}
                        className="h-4 w-4 accent-brand-tua"
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="mt-4 grid items-end gap-4 sm:grid-cols-[1fr_7rem_auto]">
                {tipeUkuran === 'standard' ? (
                  <Pilihan label="Ukuran" value={ukuran} onChange={(e) => setUkuran(e.target.value)}>
                    {(katalog?.ukuran || ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL']).map((u) => (
                      <option key={u}>{u}</option>
                    ))}
                  </Pilihan>
                ) : (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {Object.keys(LABEL_CUSTOM).map((k) => (
                      <Isian
                        key={k}
                        label={LABEL_CUSTOM[k]}
                        type="number"
                        min="1"
                        inputMode="decimal"
                        value={ukuranCustom[k]}
                        onChange={(e) => setUkuranCustom({ ...ukuranCustom, [k]: e.target.value })}
                      />
                    ))}
                  </div>
                )}
                <Isian label="Jumlah" type="number" min="1" value={jumlah} onChange={(e) => setJumlah(parseInt(e.target.value, 10))} />
                <Tombol varian="kedua" onClick={tambahItem}>
                  Tambah
                </Tombol>
              </div>
              {galatItem && (
                <Pesan nada="bahaya" className="mt-4">
                  {galatItem}
                </Pesan>
              )}

              {items.length > 0 && (
                <ul className="mt-6 divide-y divide-garis border-y border-garis">
                  {items.map((item) => (
                    <li key={item.key} className="flex items-center justify-between gap-4 py-2">
                      <span className="text-[15px]">{labelUkuran(item)}</span>
                      <span className="flex items-center gap-2">
                        <span className="angka font-semibold">{item.kuantitas} pcs</span>
                        <button
                          type="button"
                          onClick={() => setItems(items.filter((i) => i.key !== item.key))}
                          className="inline-flex min-h-11 items-center px-2 text-[15px] font-semibold text-bahaya underline-offset-4 hover:underline"
                          aria-label={`Hapus ${labelUkuran(item)}`}
                        >
                          Hapus
                        </button>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          )}

          {langkah === 2 && (
            <Panel judul="Periksa pesanan">
              <div className="grid gap-6 sm:grid-cols-[13rem_1fr]">
                {/* Pratinjau dari kanvas editor saat desain disimpan; desain lama tanpa pratinjau memakai ikon kaos berwarna. */}
                <div className="mx-auto flex aspect-square w-full max-w-60 items-center justify-center overflow-hidden rounded-panel border border-garis bg-latar sm:max-w-none">
                  {urlAset(desainAktif?.pratinjau) ? (
                    <img
                      src={urlAset(desainAktif.pratinjau)}
                      alt={`Pratinjau ${desainAktif.nama || 'desain'}`}
                      width="208"
                      height="208"
                      className="h-full w-full scale-150 object-contain"
                    />
                  ) : (
                    <Shirt className="h-24 w-24 text-tinta-lembut" fill={desainAktif?.warna_dasar || 'none'} strokeWidth={1} aria-hidden="true" />
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-xl font-bold">{desainAktif?.nama || `Desain #${desainId}`}</p>
                  <dl className="mt-3 divide-y divide-garis border-y border-garis text-[15px]">
                    {[
                      ['Model', produkAktif?.nama_produk],
                      ['Bahan', bahanAktif],
                      ['Sablon', sablonAktif],
                    ].map(([label, nilai]) => (
                      <div key={label} className="flex justify-between gap-4 py-2.5">
                        <dt className="text-tinta-lembut">{label}</dt>
                        <dd className="text-right font-semibold">{nilai}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>

              <section className="mt-6" aria-labelledby="judul-ukuran-konfirmasi">
                <h3 id="judul-ukuran-konfirmasi" className="font-bold">
                  Ukuran <span className="angka font-medium text-tinta-lembut">({totalKuantitas} pcs)</span>
                </h3>
                <ul className="mt-2 divide-y divide-garis border-y border-garis text-[15px]">
                  {items.map((i) => (
                    <li key={i.key} className="flex justify-between gap-4 py-2.5">
                      <span>{labelUkuran(i)}</span>
                      <span className="angka font-semibold">{i.kuantitas} pcs</span>
                    </li>
                  ))}
                </ul>
              </section>

              <div className="mt-6 flex flex-wrap justify-between gap-x-4 gap-y-1 border-b border-garis pb-2.5 text-[15px]">
                <span className="text-tinta-lembut">Nomor WhatsApp</span>
                <span className="angka font-semibold">
                  {currentUser?.nomor_telepon || (
                    <span className="font-normal text-bahaya">
                      Belum ada.{' '}
                      <Link to="/profile" className="font-semibold underline underline-offset-4">
                        Isi di profil
                      </Link>
                    </span>
                  )}
                </span>
              </div>

            </Panel>
          )}

          {(galatLangkah || galatKirim) && (
            <Pesan nada="bahaya" className="mt-4">
              {galatLangkah || galatKirim}
            </Pesan>
          )}

          <div className="mt-6 flex items-center justify-between gap-3">
            {langkah > 0 ? (
              <Tombol varian="kedua" onClick={() => keLangkah(langkah - 1)}>
                Kembali
              </Tombol>
            ) : (
              <span />
            )}
            {langkah < terakhir ? (
              <Tombol type="submit">Lanjut</Tombol>
            ) : (
              <Tombol onClick={kirim} memuat={mengirim} teksMemuat="Membuat pesanan...">
                Buat pesanan
              </Tombol>
            )}
          </div>
        </div>

        <aside className="rounded-panel border border-garis bg-permukaan p-5 sm:p-6 lg:sticky lg:top-24">
          <h2 className="text-lg font-bold">Ringkasan</h2>
          <dl className="mt-4 divide-y divide-garis border-y border-garis text-[15px]">
            <div className="flex justify-between gap-4 py-2">
              <dt className="text-tinta-lembut">Jumlah</dt>
              <dd className="angka font-semibold">{totalKuantitas} pcs</dd>
            </div>
            <div className="flex justify-between gap-4 py-2.5">
              <dt className="font-semibold">Estimasi total</dt>
              <dd className="angka text-xl font-extrabold">{rupiah(hargaSatuan * totalKuantitas)}</dd>
            </div>
          </dl>
          {kurang > 0 && <p className="mt-3 text-sm text-tinta-lembut">Kurang {kurang} pcs lagi.</p>}
        </aside>
      </form>

      {/* Panduan mengikuti model kaos dari desain: lengan panjang atau lengan pendek. */}
      <DialogUkuran terbuka={lihatPanduan} onTutup={() => setLihatPanduan(false)} lengan={produkAktif?.tipe_lengan} />
    </div>
  );
}

const LANGKAH = ['Produk', 'Ukuran', 'Konfirmasi'];

// Stepper garis: lingkaran bernomor (centang kalau sudah lewat) dihubungkan garis yang terisi sampai langkah aktif.
function Stepper({ langkah, onPilih }) {
  return (
    <nav aria-label="Langkah pemesanan" className="mt-8">
      <ol className="flex items-start">
        {LANGKAH.map((nama, i) => {
          const selesai = i < langkah;
          const aktif = i === langkah;
          return (
            <li key={nama} className="relative flex flex-1 flex-col items-center text-center">
              {i > 0 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-4 h-0.5 -translate-y-1/2 ${i <= langkah ? 'bg-brand-tua' : 'bg-garis'}`}
                  style={{ left: 'calc(-50% + 1.5rem)', right: 'calc(50% + 1.5rem)' }}
                />
              )}
              <button
                type="button"
                onClick={() => onPilih(i)}
                disabled={i > langkah}
                aria-current={aktif ? 'step' : undefined}
                className="group relative z-10 flex flex-col items-center gap-2 disabled:cursor-default"
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-bold ${
                    selesai
                      ? 'border-brand-tua bg-brand-tua text-white'
                      : aktif
                        ? 'border-brand-tua bg-permukaan text-brand-tua'
                        : 'border-garis-kuat bg-permukaan text-tinta-lembut'
                  }`}
                >
                  {selesai ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
                </span>
                <span className={`text-sm ${aktif ? 'font-bold text-tinta' : selesai ? 'font-semibold text-tinta group-hover:underline' : 'text-tinta-lembut'}`}>
                  {nama}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
