import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { Isian, Pilihan, Tombol, Panel, Pesan, LabelStatus, KeadaanMemuat, KeadaanGalat } from '../../components/dasar';
import { JudulHalaman } from '../../components/admin/Tabel';

const PREFERENSI = [
  { key: 'pelanggan_pesanan_baru', label: 'Rincian pesanan ke pelanggan saat pesanan dibuat' },
  { key: 'admin_pesanan_baru', label: 'Kabar ke admin saat ada pesanan baru' },
  { key: 'pelanggan_pembayaran', label: 'Kabar ke pelanggan saat pembayaran diterima' },
  { key: 'pelanggan_status', label: 'Kabar ke pelanggan saat tahap produksi berubah' },
];

// Pesan hasil simpan per bagian, hilang sendiri setelah beberapa detik.
function useHasil() {
  const [hasil, setHasil] = useState(null);
  useEffect(() => {
    if (hasil?.nada !== 'sukses') return;
    const t = setTimeout(() => setHasil(null), 3000);
    return () => clearTimeout(t);
  }, [hasil]);
  return [hasil, setHasil];
}

function StatusPerangkat({ info, memeriksa, onPeriksa, tokenTerisi }) {
  const status = memeriksa ? 'Memeriksa...' : !tokenTerisi ? 'Token belum diisi' : !info ? 'Belum diperiksa' : info.terhubung ? 'Terhubung' : 'Tidak terhubung';
  return (
    <div className="rounded-panel border border-garis bg-latar p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="flex flex-wrap items-center gap-2 font-semibold">
          Perangkat WhatsApp
          <LabelStatus status={status} />
        </p>
        <Tombol varian="kedua" memuat={memeriksa} teksMemuat="Memeriksa..." disabled={!tokenTerisi} onClick={onPeriksa}>
          Periksa koneksi
        </Tombol>
      </div>
      {info?.terhubung && (
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 text-[15px] sm:grid-cols-4">
          {[
            ['Nomor', info.perangkat],
            ['Paket', info.paket],
            ['Sisa kuota', info.kuota != null ? `${info.kuota} pesan` : null],
            ['Berlaku sampai', info.kedaluwarsa],
          ].map(([l, v]) => (
            <div key={l}>
              <dt className="text-sm text-tinta-lembut">{l}</dt>
              <dd className="angka font-semibold">{v || '-'}</dd>
            </div>
          ))}
        </dl>
      )}
      {info && !info.terhubung && tokenTerisi && (
        <p className="mt-3 text-sm text-tinta-lembut">
          {info.pesan ? `${info.pesan} ` : ''}Scan QR WhatsApp di menu Device pada{' '}
          <a href="https://fonnte.com" target="_blank" rel="noreferrer" className="font-semibold text-brand-tua underline underline-offset-4">
            fonnte.com
          </a>
          .
        </p>
      )}
    </div>
  );
}

export default function AdminSettings() {
  // Token Fonnte dan API key Gemini tidak pernah dikirim balik oleh backend; yang diketahui hanya sudah terisi atau belum.
  const [pengaturan, setPengaturan] = useState(null);
  const [galatMuat, setGalatMuat] = useState('');

  const [token, setToken] = useState('');
  const [lihatToken, setLihatToken] = useState(false);
  const [nomorAdmin, setNomorAdmin] = useState('');
  const [hasilWa, setHasilWa] = useHasil();
  const [menyimpanWa, setMenyimpanWa] = useState(false);

  const [perangkat, setPerangkat] = useState(null);
  const [memeriksa, setMemeriksa] = useState(false);

  const [hasilNotif, setHasilNotif] = useHasil();

  const [nomorUji, setNomorUji] = useState('');
  const [pesanUji, setPesanUji] = useState('Tes notifikasi PAS Production.');
  const [mengirimUji, setMengirimUji] = useState(false);
  const [hasilUji, setHasilUji] = useState(null);

  const [kunciGemini, setKunciGemini] = useState('');
  const [modelGemini, setModelGemini] = useState('');
  const [hasilGemini, setHasilGemini] = useHasil();
  const [menyimpanGemini, setMenyimpanGemini] = useState(false);

  const terapkan = (p) => {
    setPengaturan(p);
    setNomorAdmin(p.admin_whatsapp_phone || '');
    setModelGemini(p.gemini_model || p.pilihan_model_gemini[0]);
  };

  const periksa = async () => {
    setMemeriksa(true);
    try {
      setPerangkat(await api.post('/admin/pengaturan/cek-perangkat'));
    } catch (err) {
      setPerangkat({ terhubung: false, pesan: err.message });
    } finally {
      setMemeriksa(false);
    }
  };

  const muat = () => {
    setGalatMuat('');
    api
      .get('/admin/pengaturan')
      .then((p) => {
        terapkan(p);
        setNomorUji(p.admin_whatsapp_phone || '');
        if (p.fonnte_token_terisi) periksa();
      })
      .catch((err) => setGalatMuat(err.message));
  };

  useEffect(muat, []);

  const simpanWa = async (e) => {
    e.preventDefault();
    setMenyimpanWa(true);
    try {
      terapkan(await api.put('/admin/pengaturan', { fonnte_token: token.trim() || null, admin_whatsapp_phone: nomorAdmin.trim() || null }));
      setToken('');
      setHasilWa({ nada: 'sukses', teks: 'Tersimpan.' });
      periksa();
    } catch (err) {
      setHasilWa({ nada: 'bahaya', teks: err.message });
    } finally {
      setMenyimpanWa(false);
    }
  };

  const ubahPreferensi = async (key) => {
    try {
      terapkan(await api.put('/admin/pengaturan', { preferensi_notifikasi: { [key]: !pengaturan.preferensi_notifikasi[key] } }));
      setHasilNotif({ nada: 'sukses', teks: 'Tersimpan.' });
    } catch (err) {
      setHasilNotif({ nada: 'bahaya', teks: err.message });
    }
  };

  const kirimUji = async (e) => {
    e.preventDefault();
    setMengirimUji(true);
    setHasilUji(null);
    try {
      const res = await api.post('/admin/whatsapp/kirim', { nomor: nomorUji.trim(), pesan: pesanUji.trim() });
      setHasilUji({ nada: 'sukses', teks: res.message });
    } catch (err) {
      setHasilUji({ nada: 'bahaya', teks: err.message });
    } finally {
      setMengirimUji(false);
    }
  };

  const simpanGemini = async (e) => {
    e.preventDefault();
    setMenyimpanGemini(true);
    try {
      terapkan(await api.put('/admin/pengaturan', { gemini_api_key: kunciGemini.trim() || null, gemini_model: modelGemini }));
      setKunciGemini('');
      setHasilGemini({ nada: 'sukses', teks: 'Tersimpan.' });
    } catch (err) {
      setHasilGemini({ nada: 'bahaya', teks: err.message });
    } finally {
      setMenyimpanGemini(false);
    }
  };

  if (galatMuat) return <><JudulHalaman judul="Pengaturan" /><KeadaanGalat pesan={galatMuat} onCobaLagi={muat} /></>;
  if (!pengaturan) return <><JudulHalaman judul="Pengaturan" /><KeadaanMemuat /></>;

  return (
    <>
      <JudulHalaman judul="Pengaturan" />

      <div className="space-y-6">
        <Panel judul="WhatsApp (Fonnte)">
          <StatusPerangkat info={perangkat} memeriksa={memeriksa} onPeriksa={periksa} tokenTerisi={pengaturan.fonnte_token_terisi} />

          <form onSubmit={simpanWa} className="mt-6 grid gap-5 md:grid-cols-2">
            <div>
              <Isian
                label="Token Fonnte"
                type={lihatToken ? 'text' : 'password'}
                autoComplete="off"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder={pengaturan.fonnte_token_terisi ? 'Tersimpan. Isi untuk mengganti.' : ''}
                keterangan="Disimpan terenkripsi, tidak ditampilkan lagi."
              />
              <label className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" checked={lihatToken} onChange={(e) => setLihatToken(e.target.checked)} className="h-4 w-4 accent-brand" />
                Tampilkan token
              </label>
            </div>
            <Isian
              label="Nomor WhatsApp admin"
              inputMode="tel"
              value={nomorAdmin}
              onChange={(e) => setNomorAdmin(e.target.value)}
              placeholder="08..."
              keterangan="Menerima kabar pesanan baru. Juga dipakai tombol Tanya CS."
            />
            <div className="flex flex-wrap items-center gap-3 md:col-span-2">
              <Tombol type="submit" memuat={menyimpanWa} teksMemuat="Menyimpan...">
                Simpan WhatsApp
              </Tombol>
              {hasilWa && <Pesan nada={hasilWa.nada}>{hasilWa.teks}</Pesan>}
            </div>
          </form>
        </Panel>

        <Panel judul="Notifikasi otomatis">
          <fieldset>
            <legend className="sr-only">Notifikasi WhatsApp yang dikirim otomatis</legend>
            <div className="divide-y divide-garis">
              {PREFERENSI.map(({ key, label }) => (
                <label key={key} className="flex min-h-12 items-center gap-3 py-2 text-[15px]">
                  <input
                    type="checkbox"
                    checked={!!pengaturan.preferensi_notifikasi[key]}
                    onChange={() => ubahPreferensi(key)}
                    className="h-5 w-5 shrink-0 accent-brand"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          {hasilNotif && <Pesan nada={hasilNotif.nada} className="mt-3">{hasilNotif.teks}</Pesan>}
        </Panel>

        <Panel judul="Kirim pesan uji">
          <form onSubmit={kirimUji} className="grid gap-5 md:grid-cols-[14rem_1fr]">
            <Isian label="Nomor tujuan" wajib inputMode="tel" value={nomorUji} onChange={(e) => setNomorUji(e.target.value)} />
            <Isian label="Pesan" wajib value={pesanUji} onChange={(e) => setPesanUji(e.target.value)} />
            <div className="flex flex-wrap items-center gap-3 md:col-span-2">
              <Tombol type="submit" varian="kedua" memuat={mengirimUji} teksMemuat="Mengirim...">
                Kirim pesan uji
              </Tombol>
              {hasilUji && <Pesan nada={hasilUji.nada}>{hasilUji.teks}</Pesan>}
            </div>
          </form>
        </Panel>

        <Panel judul="Gemini AI" keterangan="Dipakai fitur AI di editor desain.">
          <form onSubmit={simpanGemini} className="grid gap-5 md:grid-cols-2">
            <Isian
              label="API key Gemini"
              type="password"
              autoComplete="off"
              value={kunciGemini}
              onChange={(e) => setKunciGemini(e.target.value)}
              placeholder={pengaturan.gemini_api_key_terisi ? 'Tersimpan. Isi untuk mengganti.' : 'Dari Google AI Studio'}
            />
            <Pilihan
              label="Model"
              value={modelGemini}
              onChange={(e) => setModelGemini(e.target.value)}
              keterangan="Kalau gagal, otomatis coba model lain."
            >
              {pengaturan.pilihan_model_gemini.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </Pilihan>
            <div className="flex flex-wrap items-center gap-3 md:col-span-2">
              <Tombol type="submit" varian="kedua" memuat={menyimpanGemini} teksMemuat="Menyimpan...">
                Simpan Gemini
              </Tombol>
              {hasilGemini && <Pesan nada={hasilGemini.nada}>{hasilGemini.teks}</Pesan>}
            </div>
          </form>
        </Panel>
      </div>
    </>
  );
}
