import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Pencil, Shirt } from 'lucide-react';
import { api, urlAset } from '../../lib/api';
import { tanggal, useMuat } from '../../lib/format';
import { desainKosong, desainKeEditor, editorKeFormData, pakaiUrlServer, sisiLapisan } from '../../lib/desain';
import AdeganKaos, { ambilPratinjau } from '../../components/kaos3d/AdeganKaos';
import PanelEditor, { tabUntuk } from '../../components/kaos3d/PanelEditor';
import { Tombol, Pesan, Dialog, Logo, KeadaanMemuat, KeadaanGalat, kelasTombol } from '../../components/dasar';

const MODEL = [
  { id: 'short', nama: 'Lengan pendek' },
  { id: 'long', nama: 'Lengan panjang' },
];
const namaModel = (id) => MODEL.find((m) => m.id === id)?.nama ?? 'Kaos';
const waktu = (iso) => tanggal(iso, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

// Siluet sederhana untuk kartu pilihan model.
function Siluet({ lengan, className = 'h-28 w-28' }) {
  const panjang = lengan === 'long';
  return (
    <svg viewBox="0 0 120 120" aria-hidden="true" className={className}>
      <path
        d={
          panjang
            ? 'M42 14 L30 18 L14 30 L6 102 L20 104 L28 46 L30 108 L90 108 L92 46 L100 104 L114 102 L106 30 L90 18 L78 14 Q60 26 42 14 Z'
            : 'M42 14 L30 18 L8 34 L18 52 L30 44 L30 108 L90 108 L90 44 L102 52 L112 34 L90 18 L78 14 Q60 26 42 14 Z'
        }
        fill="var(--color-latar)"
        stroke="var(--color-tinta)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function KartuDraf({ draf, onLanjut, onHapus }) {
  const pratinjau = urlAset(draf.pratinjau);
  return (
    <li className="flex flex-col overflow-hidden rounded-panel border border-garis bg-permukaan">
      <button type="button" onClick={() => onLanjut(draf)} className="group block text-left">
        <div className="flex aspect-[4/3] items-center justify-center bg-latar">
          {pratinjau ? (
            <img src={pratinjau} alt="" className="h-full w-full object-contain" />
          ) : (
            <Shirt className="h-16 w-16" style={{ color: draf.warna_dasar }} aria-hidden="true" />
          )}
        </div>
        <div className="p-4 pb-2">
          <p className="truncate font-bold group-hover:underline group-hover:underline-offset-4">{draf.nama || `Desain #${draf.id}`}</p>
          <p className="text-sm text-tinta-lembut">
            {namaModel(draf.tipe_lengan)} · diubah {waktu(draf.diubah_pada)}
          </p>
        </div>
      </button>
      <div className="mt-auto flex items-center justify-between gap-2 p-4 pt-2">
        <Tombol onClick={() => onLanjut(draf)}>Lanjutkan</Tombol>
        <button
          type="button"
          onClick={() => onHapus(draf)}
          className="inline-flex min-h-11 items-center px-2 text-[15px] font-semibold text-bahaya underline-offset-4 hover:underline"
        >
          Hapus
        </button>
      </div>
    </li>
  );
}

// Halaman awal: buat desain baru (pilih model sekali) atau lanjutkan draft.
function MulaiDesain({ onBaru, onLanjut }) {
  const { data, memuat, galat, muatUlang } = useMuat(() => api.get('/desain?status=draf'));
  const daftar = data?.data ?? [];
  const [akanDihapus, setAkanDihapus] = useState(null);
  const [menghapus, setMenghapus] = useState(false);
  const [galatHapus, setGalatHapus] = useState('');

  const hapus = async () => {
    setMenghapus(true);
    setGalatHapus('');
    try {
      await api.delete(`/desain/${akanDihapus.id}`);
      setAkanDihapus(null);
      muatUlang();
    } catch (err) {
      setGalatHapus(err.message);
    } finally {
      setMenghapus(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-latar">
      <header className="border-b border-garis bg-permukaan">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
          <Logo ke="/dashboard" />
          <Link to="/dashboard" className={kelasTombol({ varian: 'teks' })}>
            Kembali ke dashboard
          </Link>
        </div>
      </header>
      <main id="konten" className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-8 lg:py-16">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Desain kaos</h1>

        <section aria-labelledby="judul-baru" className="mt-10">
          <h2 id="judul-baru" className="text-xl font-bold">
            Buat desain baru
          </h2>
          <p className="mt-1 text-tinta-lembut">Pilih model. Model tidak bisa diganti setelah masuk editor.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {MODEL.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onBaru(m.id)}
                className="group flex flex-col items-center rounded-panel border border-garis bg-permukaan p-6 text-center hover:border-brand-tua hover:shadow-[inset_0_0_0_1px_var(--color-brand-tua)]"
              >
                <Siluet lengan={m.id} />
                <span className="mt-4 text-lg font-bold group-hover:underline group-hover:underline-offset-4">{m.nama}</span>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="judul-draf" className="mt-14">
          <h2 id="judul-draf" className="text-xl font-bold">
            Lanjutkan draft
          </h2>
          <div className="mt-5">
            {memuat ? (
              <KeadaanMemuat teks="Memuat draft..." />
            ) : galat ? (
              <KeadaanGalat pesan={galat} onCobaLagi={muatUlang} />
            ) : daftar.length === 0 ? (
              <p className="text-tinta-lembut">Belum ada draft. Desain yang kamu simpan tanpa dipesan akan muncul di sini.</p>
            ) : (
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {daftar.map((d) => (
                  <KartuDraf key={d.id} draf={d} onLanjut={onLanjut} onHapus={setAkanDihapus} />
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>

      <Dialog
        terbuka={!!akanDihapus}
        onTutup={() => {
          setAkanDihapus(null);
          setGalatHapus('');
        }}
        judul={`Hapus ${akanDihapus?.nama || 'draft ini'}?`}
        keterangan="Draft yang dihapus tidak bisa dikembalikan."
        aksi={
          <>
            <Tombol varian="kedua" onClick={() => setAkanDihapus(null)}>
              Batal
            </Tombol>
            <Tombol varian="bahaya" onClick={hapus} memuat={menghapus} teksMemuat="Menghapus...">
              Hapus draft
            </Tombol>
          </>
        }
      >
        {galatHapus && <Pesan nada="bahaya">{galatHapus}</Pesan>}
      </Dialog>
    </div>
  );
}

const namaAwal = () => `Desain ${tanggal(new Date().toISOString(), { day: 'numeric', month: 'short' })}`;
// Pembanding perubahan: id lapisan dan URL gambar ikut, jadi ganti gambar juga terhitung perubahan.
const jejak = (desain, nama) => JSON.stringify([desain, nama]);

function Editor({ awal }) {
  const navigate = useNavigate();
  const [desain, setDesain] = useState(awal.desain);
  const [nama, setNama] = useState(awal.nama);
  const [drafId, setDrafId] = useState(awal.id);
  const [asli, setAsli] = useState(awal.id ? awal.desain : null);
  const [tersimpan, setTersimpan] = useState(() => jejak(awal.desain, awal.nama));
  const [terpilihId, setTerpilihId] = useState(null);
  const [sisi, setSisi] = useState('front');
  const [resetKamera, setResetKamera] = useState(0);
  const [tab, setTab] = useState('warna');
  const [menyimpan, setMenyimpan] = useState(null);
  const [pesan, setPesan] = useState(null);
  const [konfirmasiKeluar, setKonfirmasiKeluar] = useState(false);
  const [konfirmasiPesan, setKonfirmasiPesan] = useState(false);
  const gl = useRef(null);
  const isianNama = useRef(null);

  // Pesan berhasil hilang sendiri; pesan galat tetap sampai ada aksi berikutnya.
  useEffect(() => {
    if (pesan?.nada !== 'sukses') return;
    const t = setTimeout(() => setPesan(null), 3000);
    return () => clearTimeout(t);
  }, [pesan]);

  const adaPerubahan = useMemo(() => jejak(desain, nama) !== tersimpan, [desain, nama, tersimpan]);

  const ubah = useCallback((patch) => setDesain((d) => ({ ...d, ...patch })), []);
  const ubahLapisan = useCallback(
    (id, patch) => setDesain((d) => ({ ...d, lapisan: d.lapisan.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),
    [],
  );

  // Memilih lapisan di kaos membuka tab yang sesuai.
  const pilih = useCallback(
    (id) => {
      setTerpilihId(id);
      const l = desain.lapisan.find((x) => x.id === id);
      if (l) setTab(tabUntuk(l));
    },
    [desain.lapisan],
  );

  // Sisi berubah dari tombol (kamera ikut diputar) atau dari kamera yang diputar pengguna.
  const aturSisi = (s) => {
    setSisi(s);
    const l = desain.lapisan.find((x) => x.id === terpilihId);
    if (l && sisiLapisan(l) !== s) setTerpilihId(null);
  };
  const gantiSisi = (s) => {
    aturSisi(s);
    setResetKamera((n) => n + 1);
  };

  // Delete/Backspace menghapus lapisan terpilih, kecuali saat sedang mengetik.
  useEffect(() => {
    const tekan = (e) => {
      if (!terpilihId || !['Delete', 'Backspace'].includes(e.key)) return;
      if (e.target.closest('input, textarea, select, [contenteditable]')) return;
      e.preventDefault();
      setDesain((d) => ({ ...d, lapisan: d.lapisan.filter((l) => l.id !== terpilihId) }));
      setTerpilihId(null);
    };
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, [terpilihId]);

  // Tutup tab atau muat ulang saat ada perubahan: browser menampilkan peringatan bawaannya.
  useEffect(() => {
    if (!adaPerubahan) return;
    const cegah = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', cegah);
    return () => window.removeEventListener('beforeunload', cegah);
  }, [adaPerubahan]);

  // Simpan sebagai draft. Kotak pilih disembunyikan dulu supaya tidak ikut di gambar pratinjau.
  const simpanDraf = async (sebab) => {
    setMenyimpan(sebab);
    setPesan(null);
    try {
      setTerpilihId(null);
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const pratinjau = await ambilPratinjau(gl.current);
      const fd = await editorKeFormData(desain, asli, { status: 'draf', nama: nama || namaAwal(), pratinjau });
      const res = await api.post(drafId ? `/desain/${drafId}` : '/desain', fd);
      const baru = pakaiUrlServer(desain, res.data);
      const namaBaru = res.data.nama || nama;
      setDesain(baru);
      setNama(namaBaru);
      setDrafId(res.data.id);
      setAsli(baru);
      setTersimpan(jejak(baru, namaBaru));
      return res.data.id;
    } catch (err) {
      setPesan({ nada: 'bahaya', teks: `Desain gagal disimpan: ${err.message}` });
      setMenyimpan(null);
      throw err;
    }
  };

  const simpanSaja = async () => {
    try {
      await simpanDraf('draf');
      setMenyimpan(null);
      setPesan({ nada: 'sukses', teks: 'Draft tersimpan.' });
    } catch {
      // pesan galat sudah ditampilkan
    }
  };

  // Desain tetap draft sampai pesanan dibuat; backend mengubahnya jadi final saat dipesan.
  const simpanDanPesan = async () => {
    try {
      const id = await simpanDraf('pesan');
      navigate('/order', { state: { designId: id } });
    } catch {
      // pesan galat sudah ditampilkan
    }
  };

  const simpanDanKeluar = async () => {
    try {
      await simpanDraf('keluar');
      navigate('/design', { replace: true, state: { segar: Date.now() } });
    } catch {
      setKonfirmasiKeluar(false);
    }
  };

  const keluar = () => (adaPerubahan ? setKonfirmasiKeluar(true) : navigate('/design', { replace: true, state: { segar: Date.now() } }));

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-latar">
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-garis bg-permukaan px-3 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-1 sm:gap-3">
          <button type="button" onClick={keluar} className={kelasTombol({ varian: 'teks', className: 'text-tinta' })} aria-label="Keluar dari editor">
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-0 flex-1">
            {/* Nama draft diedit langsung di sini; ikon pensil dan garis putus-putus menandai bisa diubah. */}
            <label className="group flex max-w-xs cursor-text items-center gap-1.5 rounded-tombol px-1.5 hover:bg-latar focus-within:bg-latar">
              <span className="sr-only">Nama desain</span>
              <input
                ref={isianNama}
                value={nama}
                onChange={(e) => setNama(e.target.value.slice(0, 60))}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                placeholder={namaAwal()}
                className="min-w-0 flex-1 truncate border-b border-dashed border-garis-kuat bg-transparent py-0.5 text-lg font-bold placeholder:text-tinta-lembut focus-visible:border-solid focus-visible:border-brand-tua focus-visible:outline-none"
              />
              <Pencil className="h-4 w-4 shrink-0 text-tinta-lembut group-hover:text-tinta" aria-hidden="true" />
            </label>
            <p className="truncate px-1.5 text-sm text-tinta-lembut">
              {namaModel(desain.lengan)}
              {adaPerubahan ? ' · belum disimpan' : drafId ? ' · tersimpan' : ''}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Tombol varian="kedua" onClick={simpanSaja} memuat={menyimpan === 'draf'} teksMemuat="Menyimpan..." disabled={!!menyimpan}>
            <span className="hidden sm:inline">Simpan draft</span>
            <span className="sm:hidden">Simpan</span>
          </Tombol>
          <Tombol onClick={() => setKonfirmasiPesan(true)} disabled={!!menyimpan}>
            Buat pesanan
          </Tombol>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
        <aside className="flex min-h-0 flex-1 flex-col border-t border-garis bg-permukaan lg:w-[23rem] lg:flex-none lg:border-r lg:border-t-0">
          <PanelEditor
            desain={desain}
            ubah={ubah}
            terpilihId={terpilihId}
            onPilih={pilih}
            sisi={sisi}
            setSisi={gantiSisi}
            tab={tab}
            setTab={setTab}
          />
        </aside>

        <main id="konten" className="relative h-[45vh] shrink-0 lg:h-auto lg:flex-1">
          <AdeganKaos
            desain={desain}
            sisi={sisi}
            resetKamera={resetKamera}
            bisaEdit
            terpilihId={terpilihId}
            onPilih={pilih}
            onUbahLapisan={ubahLapisan}
            onSisi={aturSisi}
            onSiap={(g) => (gl.current = g)}
          />

          <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-end p-3 sm:p-4">
            {pesan ? (
              <div className="pointer-events-auto w-full sm:max-w-sm">
                <Pesan nada={pesan.nada}>{pesan.teks}</Pesan>
              </div>
            ) : (
              desain.lapisan.length > 0 && (
                <p className="hidden rounded-tombol bg-permukaan/90 px-3 py-2 text-sm text-tinta-lembut sm:block">
                  Seret untuk memindahkan, tarik sudut untuk mengubah ukuran.
                </p>
              )
            )}
          </div>

          <div className="absolute inset-x-0 bottom-3 flex justify-center sm:bottom-5">
            <div role="radiogroup" aria-label="Sisi kaos" className="inline-flex rounded-tombol border border-garis bg-permukaan p-1 shadow-melayang">
              {[
                ['front', 'Depan'],
                ['back', 'Belakang'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={sisi === id}
                  onClick={() => gantiSisi(id)}
                  className={`min-h-10 min-w-24 rounded-[3px] px-4 text-[15px] font-semibold ${sisi === id ? 'bg-tinta text-white' : 'text-tinta-lembut hover:text-tinta'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>

      <Dialog
        terbuka={konfirmasiPesan}
        onTutup={() => !menyimpan && setKonfirmasiPesan(false)}
        judul="Desainnya sudah sesuai?"
        aksi={
          <>
            <Tombol varian="kedua" onClick={() => setKonfirmasiPesan(false)} disabled={!!menyimpan}>
              Cek lagi
            </Tombol>
            <Tombol onClick={simpanDanPesan} memuat={menyimpan === 'pesan'} teksMemuat="Menyimpan...">
              Ya, sudah sesuai
            </Tombol>
          </>
        }
      >
        {pesan?.nada === 'bahaya' && (
          <Pesan nada="bahaya" className="mt-3">
            {pesan.teks}
          </Pesan>
        )}
      </Dialog>

      <Dialog
        terbuka={konfirmasiKeluar}
        onTutup={() => !menyimpan && setKonfirmasiKeluar(false)}
        judul="Simpan desain sebelum keluar?"
        keterangan="Simpan sebagai draft supaya bisa kamu lanjutkan nanti dari halaman Desain kaos."
        aksi={
          <>
            <button
              type="button"
              onClick={() => navigate('/design', { replace: true, state: { segar: Date.now() } })}
              disabled={!!menyimpan}
              className="mr-auto inline-flex min-h-11 items-center px-2 text-[15px] font-semibold text-bahaya underline-offset-4 hover:underline disabled:opacity-45"
            >
              Keluar tanpa menyimpan
            </button>
            <Tombol varian="kedua" onClick={() => setKonfirmasiKeluar(false)} disabled={!!menyimpan}>
              Lanjut desain
            </Tombol>
            <Tombol onClick={simpanDanKeluar} memuat={menyimpan === 'keluar'} teksMemuat="Menyimpan...">
              Simpan draft
            </Tombol>
          </>
        }
      >
        <label className="block">
          <span className="text-sm font-semibold">Nama draft</span>
          <input
            value={nama}
            onChange={(e) => setNama(e.target.value.slice(0, 60))}
            placeholder={namaAwal()}
            className="mt-1.5 block min-h-11 w-full rounded-tombol border border-garis-kuat px-3.5 text-[15px] focus-visible:border-brand-tua focus-visible:outline-none"
          />
        </label>
        {pesan?.nada === 'bahaya' && (
          <Pesan nada="bahaya" className="mt-3">
            {pesan.teks}
          </Pesan>
        )}
      </Dialog>
    </div>
  );
}

export default function Design3D() {
  const location = useLocation();
  const [awal, setAwal] = useState(null);

  // Keluar dari editor menavigasi ulang ke /design; navigasi baru selalu kembali ke halaman awal.
  const [lokasi, setLokasi] = useState(location.key);
  if (lokasi !== location.key) {
    setLokasi(location.key);
    setAwal(null);
  }

  const mulaiBaru = (lengan) => setAwal({ id: null, nama: '', desain: desainKosong(lengan) });
  const lanjutkan = (draf) => setAwal({ id: draf.id, nama: draf.nama || '', desain: desainKeEditor(draf) });

  return awal ? <Editor key={awal.id ?? 'baru'} awal={awal} /> : <MulaiDesain onBaru={mulaiBaru} onLanjut={lanjutkan} />;
}
