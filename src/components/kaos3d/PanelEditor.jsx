import { useState } from 'react';
import { HexColorPicker } from 'react-colorful';
import { Palette, Type, ImagePlus, Sparkles, Trash2, FlipHorizontal2, Crosshair } from 'lucide-react';
import { Tombol, Pesan, kelasTombol } from '../dasar';
import DesignExtractorModal from '../ui/DesignExtractorModal';
import DesignColorCustomizer from '../ui/DesignColorCustomizer';
import { generateGraphicWithGemini } from '../../services/geminiService';
import { DAFTAR_FONT, KELOMPOK_FONT, cariFont } from './font';
import { lapisanTeks, lapisanGambar, slotKosong, sisiLapisan, POSISI_AWAL, MAKS_GAMBAR } from '../../lib/desain';

export const WARNA_KAOS = [
  ['Putih', '#ffffff'],
  ['Hitam', '#111111'],
  ['Abu misty', '#c8c9cc'],
  ['Abu tua', '#4b4f56'],
  ['Cream', '#efe3c8'],
  ['Navy', '#1f2a44'],
  ['Biru benhur', '#2f5d9e'],
  ['Biru langit', '#8ecae6'],
  ['Turkis', '#1a9e9b'],
  ['Hijau botol', '#1f4d36'],
  ['Army', '#4b5320'],
  ['Kuning mustard', '#d4a017'],
  ['Kuning', '#f6d32d'],
  ['Oranye', '#ef7d1a'],
  ['Merah', '#c62828'],
  ['Maroon', '#6d1a26'],
  ['Pink', '#f4a6b8'],
  ['Ungu', '#6a3d9a'],
  ['Coklat', '#6b4423'],
];

const GRADIEN_SIAP = [
  ['Senja', '#f97316', '#7c3aed'],
  ['Laut', '#0ea5e9', '#1e3a8a'],
  ['Hutan', '#16a34a', '#064e3b'],
  ['Arang', '#6b7280', '#111111'],
  ['Permen', '#f472b6', '#a78bfa'],
  ['Pasir', '#efe3c8', '#b45309'],
];

const ARAH_GRADIEN = [
  ['vertikal', 'Atas ke bawah'],
  ['horizontal', 'Kiri ke kanan'],
  ['diagonal', 'Miring'],
];

const TAB = [
  { id: 'warna', label: 'Warna', Ikon: Palette },
  { id: 'teks', label: 'Teks', Ikon: Type },
  { id: 'gambar', label: 'Gambar', Ikon: ImagePlus },
  { id: 'ai', label: 'AI', Ikon: Sparkles },
];

const tabUntuk = (lapisan) => (lapisan?.jenis === 'gambar' ? 'gambar' : 'teks');

function Judul({ children, className = '' }) {
  return <h3 className={`text-sm font-bold ${className}`}>{children}</h3>;
}

function Geser({ label, nilai, tampil, min, maks, langkah = 0.01, onUbah }) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm">
        <span className="font-semibold">{label}</span>
        <span className="angka text-tinta-lembut">{tampil ?? nilai}</span>
      </span>
      <input type="range" min={min} max={maks} step={langkah} value={nilai} onChange={(e) => onUbah(parseFloat(e.target.value))} className="mt-1 w-full accent-brand-tua" />
    </label>
  );
}

function PilihWarna({ nilai, onUbah, daftar = WARNA_KAOS, label = 'Warna' }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{label}</legend>
      <div className="grid grid-cols-7 gap-1.5">
        {daftar.map(([nama, hex]) => (
          <button
            key={hex}
            type="button"
            title={nama}
            aria-label={nama}
            aria-pressed={nilai.toLowerCase() === hex}
            onClick={() => onUbah(hex)}
            className={`aspect-square w-full rounded-tombol border ${
              nilai.toLowerCase() === hex ? 'border-tinta ring-2 ring-tinta ring-offset-2' : 'border-garis-kuat/50 hover:border-tinta'
            }`}
            style={{ backgroundColor: hex }}
          />
        ))}
      </div>
      <details className="mt-3">
        <summary className={kelasTombol({ varian: 'teks', className: '-ml-2 marker:content-none' })}>Warna lain</summary>
        <div className="mt-2 space-y-2">
          <HexColorPicker color={nilai} onChange={onUbah} style={{ width: '100%', height: 160 }} />
          <IsianHex key={nilai} nilai={nilai} onUbah={onUbah} />
        </div>
      </details>
    </fieldset>
  );
}

// Diketik bebas; warna baru dipakai begitu kodenya lengkap 6 digit.
function IsianHex({ nilai, onUbah }) {
  const [teks, setTeks] = useState(nilai);
  return (
    <input
      value={teks}
      onChange={(e) => {
        const v = e.target.value.trim();
        setTeks(v);
        if (/^#[0-9a-fA-F]{6}$/.test(v)) onUbah(v.toLowerCase());
      }}
      aria-label="Kode warna"
      maxLength={7}
      className="angka min-h-11 w-full rounded-tombol border border-garis-kuat px-3 text-[15px] uppercase"
    />
  );
}

function TabWarna({ desain, ubah }) {
  const gradien = desain.gradien;
  const unggahMotif = (e) => {
    const file = e.target.files?.[0];
    if (file) ubah({ motif: { url: URL.createObjectURL(file), skala: 1, sudut: 0 } });
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div role="radiogroup" aria-label="Jenis warna" className="grid grid-cols-2 rounded-tombol border border-garis p-1">
        {[
          [false, 'Polos'],
          [true, 'Gradien'],
        ].map(([aktif, label]) => (
          <button
            key={label}
            type="button"
            role="radio"
            aria-checked={!!gradien === aktif}
            onClick={() => ubah({ gradien: aktif ? gradien ?? { warna2: '#7c3aed', arah: 'vertikal' } : null })}
            className={`min-h-10 rounded-[3px] text-[15px] font-semibold ${!!gradien === aktif ? 'bg-tinta text-white' : 'text-tinta-lembut hover:text-tinta'}`}
          >
            {label}
          </button>
        ))}
      </div>

      {!gradien ? (
        <PilihWarna nilai={desain.warna} onUbah={(warna) => ubah({ warna })} label="Warna kaos" />
      ) : (
        <>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Pilihan cepat</legend>
            <div className="grid grid-cols-3 gap-2">
              {GRADIEN_SIAP.map(([nama, a, b]) => {
                const aktif = desain.warna === a && gradien.warna2 === b;
                return (
                  <button
                    key={nama}
                    type="button"
                    aria-pressed={aktif}
                    onClick={() => ubah({ warna: a, gradien: { ...gradien, warna2: b } })}
                    className={`rounded-tombol border p-1 text-left text-sm ${aktif ? 'border-tinta ring-2 ring-tinta' : 'border-garis hover:border-tinta'}`}
                  >
                    <span className="block h-8 rounded-[3px]" style={{ background: `linear-gradient(180deg, ${a}, ${b})` }} />
                    <span className="mt-1 block px-0.5 font-medium">{nama}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            {[
              ['Warna 1', desain.warna, (w) => ubah({ warna: w })],
              ['Warna 2', gradien.warna2, (w) => ubah({ gradien: { ...gradien, warna2: w } })],
            ].map(([label, nilai, set]) => (
              <label key={label} className="block">
                <span className="text-sm font-semibold">{label}</span>
                <span className="mt-1 flex min-h-11 items-center gap-2 rounded-tombol border border-garis-kuat px-2">
                  <input type="color" value={nilai} onChange={(e) => set(e.target.value)} className="h-7 w-7 cursor-pointer border-0 bg-transparent p-0" />
                  <span className="angka text-sm uppercase">{nilai}</span>
                </span>
              </label>
            ))}
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Arah</legend>
            <div className="space-y-1">
              {ARAH_GRADIEN.map(([id, label]) => (
                <label key={id} className="flex min-h-10 items-center gap-2 text-[15px]">
                  <input type="radio" name="arah-gradien" checked={gradien.arah === id} onChange={() => ubah({ gradien: { ...gradien, arah: id } })} className="h-4 w-4 accent-brand-tua" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
          <Pesan>Kaos gradien dicetak penuh, harganya dikonfirmasi admin dulu.</Pesan>
        </>
      )}

      <div className="border-t border-garis pt-5">
        <Judul>Motif</Judul>
        <p className="mt-1 text-sm text-tinta-lembut">Gambar diulang ke seluruh kaos.</p>
        {desain.motif ? (
          <div className="mt-3 space-y-3">
            <Geser label="Ukuran pola" nilai={desain.motif.skala} tampil={`${desain.motif.skala.toFixed(1)}×`} min={0.5} maks={5} langkah={0.1} onUbah={(skala) => ubah({ motif: { ...desain.motif, skala } })} />
            <Geser label="Putar" nilai={desain.motif.sudut} tampil={`${desain.motif.sudut}°`} min={0} maks={360} langkah={1} onUbah={(sudut) => ubah({ motif: { ...desain.motif, sudut } })} />
            <Tombol varian="bahaya" onClick={() => ubah({ motif: null })}>
              Hapus motif
            </Tombol>
          </div>
        ) : (
          <label className={kelasTombol({ varian: 'kedua', className: 'mt-3 cursor-pointer' })}>
            Unggah motif
            <input type="file" accept="image/*" onChange={unggahMotif} className="sr-only" />
          </label>
        )}
      </div>
    </div>
  );
}

function DaftarLapisan({ lapisan, terpilihId, onPilih, kosong }) {
  if (lapisan.length === 0) {
    const { Ikon, judul, keterangan } = kosong;
    return (
      <div className="flex flex-col items-center rounded-panel border border-dashed border-garis-kuat px-5 py-8 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-latar">
          <Ikon className="h-6 w-6 text-tinta-lembut" aria-hidden="true" />
        </span>
        <p className="mt-3 font-semibold">{judul}</p>
        <p className="mt-1 max-w-[16rem] text-sm text-tinta-lembut">{keterangan}</p>
      </div>
    );
  }
  return (
    <ul className="divide-y divide-garis rounded-panel border border-garis">
      {lapisan.map((l) => (
        <li key={l.id}>
          <button
            type="button"
            aria-pressed={terpilihId === l.id}
            onClick={() => onPilih(l.id)}
            className={`flex min-h-11 w-full items-center justify-between gap-3 px-3 text-left text-[15px] ${terpilihId === l.id ? 'bg-brand-muda font-semibold' : 'hover:bg-latar'}`}
          >
            <span className="flex min-w-0 items-center gap-2">
              {l.jenis === 'gambar' && <img src={l.url} alt="" className="h-7 w-7 shrink-0 rounded-[3px] border border-garis object-contain" />}
              <span className="truncate">{l.jenis === 'teks' ? l.teks || 'Teks kosong' : `Gambar ${l.slot === 'file_logo' ? '1' : l.slot === 'desain_penuh_depan' ? '2' : '3'}`}</span>
            </span>
            <span className="shrink-0 text-sm text-tinta-lembut">{sisiLapisan(l) === 'back' ? 'Belakang' : 'Depan'}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

// Aksi lapisan: tombol sekunder sejajar (Flip untuk gambar, Posisikan), Hapus selebar panel di bawahnya.
function AksiLapisan({ lapisan, sisi, ubahLapisan, hapus }) {
  const gambar = lapisan.jenis === 'gambar';
  return (
    <div className="space-y-2">
      <div className={`grid gap-2 ${gambar ? 'grid-cols-2' : ''}`}>
        {gambar && (
          <Tombol varian="kedua" penuh onClick={() => ubahLapisan(lapisan.id, { flipX: !lapisan.flipX })} aria-pressed={lapisan.flipX}>
            <FlipHorizontal2 className="h-4 w-4" aria-hidden="true" /> Flip
          </Tombol>
        )}
        <Tombol varian="kedua" penuh onClick={() => ubahLapisan(lapisan.id, POSISI_AWAL[sisi])}>
          <Crosshair className="h-4 w-4" aria-hidden="true" /> Posisikan ke {sisi === 'back' ? 'belakang' : 'depan'}
        </Tombol>
      </div>
      <Tombol varian="bahaya" penuh onClick={() => hapus(lapisan.id)}>
        <Trash2 className="h-4 w-4" aria-hidden="true" /> Hapus
      </Tombol>
    </div>
  );
}

function TabTeks({ desain, terpilih, terpilihId, onPilih, tambah, ubahLapisan, hapus, sisi }) {
  const daftar = desain.lapisan.filter((l) => l.jenis === 'teks');
  const t = terpilih?.jenis === 'teks' ? terpilih : null;
  const font = t ? cariFont(t.font) : null;

  return (
    <div className="space-y-5">
      <Tombol penuh onClick={() => tambah(lapisanTeks(sisi))}>
        Tambah teks
      </Tombol>
      <DaftarLapisan
        lapisan={daftar}
        terpilihId={terpilihId}
        onPilih={onPilih}
        kosong={{ Ikon: Type, judul: 'Belum ada teks', keterangan: 'Teks baru muncul di sisi kaos yang sedang kamu lihat.' }}
      />

      {t && (
        <div className="space-y-5 border-t border-garis pt-5">
          <label className="block">
            <span className="text-sm font-semibold">Isi teks</span>
            <textarea
              rows={2}
              value={t.teks}
              maxLength={60}
              onChange={(e) => ubahLapisan(t.id, { teks: e.target.value })}
              className="mt-1.5 block w-full resize-y rounded-tombol border border-garis-kuat px-3.5 py-2.5 text-[15px] focus-visible:border-brand-tua focus-visible:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-sm font-semibold">Font</span>
            <select
              value={font.id}
              onChange={(e) => ubahLapisan(t.id, { font: e.target.value })}
              className="mt-1.5 block min-h-11 w-full rounded-tombol border border-garis-kuat bg-permukaan px-3 text-[15px]"
            >
              {KELOMPOK_FONT.map((k) => (
                <optgroup key={k} label={k}>
                  {DAFTAR_FONT.filter((f) => f.kelompok === k).map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nama}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
            <span
              className="mt-2 block truncate rounded-tombol bg-latar px-3 py-2 text-2xl"
              style={{ fontFamily: `"${font.family}"`, fontWeight: font.berat }}
              aria-hidden="true"
            >
              {t.teks || 'Contoh teks'}
            </span>
          </label>
          <PilihWarna nilai={t.warna} onUbah={(warna) => ubahLapisan(t.id, { warna })} label="Warna teks" />
          <Geser label="Ukuran" nilai={t.skala} tampil={`${Math.round(t.skala * 1000)}`} min={0.03} maks={0.3} langkah={0.005} onUbah={(skala) => ubahLapisan(t.id, { skala })} />
          <Geser label="Putar" nilai={t.sudut} tampil={`${t.sudut}°`} min={-180} maks={180} langkah={1} onUbah={(sudut) => ubahLapisan(t.id, { sudut })} />
          <AksiLapisan lapisan={t} sisi={sisi} ubahLapisan={ubahLapisan} hapus={hapus} />
        </div>
      )}
    </div>
  );
}

function TabGambar({ desain, ubah, terpilih, terpilihId, onPilih, tambah, ubahLapisan, hapus, sisi, setSisi }) {
  const daftar = desain.lapisan.filter((l) => l.jenis === 'gambar');
  const g = terpilih?.jenis === 'gambar' ? terpilih : null;
  const slot = slotKosong(desain.lapisan);
  const [pembersih, setPembersih] = useState(null);

  const unggah = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file && slot) tambah(lapisanGambar(URL.createObjectURL(file), slot, sisi));
  };

  return (
    <div className="space-y-5">
      {slot ? (
        <div className="grid gap-2">
          <label className={kelasTombol({ penuh: true, className: 'cursor-pointer' })}>
            Unggah gambar
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={unggah} className="sr-only" />
          </label>
          <p className="text-sm text-tinta-lembut">PNG tanpa latar paling rapi. Maksimal {MAKS_GAMBAR} gambar.</p>
        </div>
      ) : (
        <Pesan nada="peringatan">Sudah {MAKS_GAMBAR} gambar. Hapus salah satu untuk menambah.</Pesan>
      )}

      <DaftarLapisan
        lapisan={daftar}
        terpilihId={terpilihId}
        onPilih={(id) => {
          onPilih(id);
          const l = daftar.find((x) => x.id === id);
          if (l && sisiLapisan(l) !== sisi) setSisi(sisiLapisan(l));
        }}
        kosong={{ Ikon: ImagePlus, judul: 'Belum ada gambar', keterangan: 'Gambar baru muncul di sisi kaos yang sedang kamu lihat.' }}
      />

      {g && (
        <div className="space-y-5 border-t border-garis pt-5">
          <div
            className="flex h-28 items-center justify-center rounded-panel border border-garis p-2"
            style={{ background: 'repeating-conic-gradient(#e5e7eb 0% 25%, #ffffff 0% 50%) 0 0 / 12px 12px' }}
          >
            <img src={g.url} alt="Gambar terpilih" className="max-h-full max-w-full object-contain" />
          </div>
          <Tombol varian="kedua" penuh onClick={() => setPembersih(g.id)}>
            Bersihkan latar
          </Tombol>
          <DesignColorCustomizer currentImage={g.url} originalImage={g.asli} onUpdateImage={(url) => ubahLapisan(g.id, { url })} />
          <Geser label="Ukuran" nilai={g.skala} tampil={`${Math.round(g.skala * 1000)}`} min={0.04} maks={0.5} onUbah={(skala) => ubahLapisan(g.id, { skala })} />
          <Geser label="Putar" nilai={g.sudut} tampil={`${g.sudut}°`} min={-180} maks={180} langkah={1} onUbah={(sudut) => ubahLapisan(g.id, { sudut })} />
          <AksiLapisan lapisan={g} sisi={sisi} ubahLapisan={ubahLapisan} hapus={hapus} />
        </div>
      )}

      <DesignExtractorModal
        isOpen={!!pembersih}
        originalImage={desain.lapisan.find((l) => l.id === pembersih)?.asli}
        onClose={() => setPembersih(null)}
        onApply={(url) => ubahLapisan(pembersih, { url, asli: url })}
      />
    </div>
  );
}

const GAYA_AI = [
  ['streetwear', 'Streetwear'],
  ['vintage', 'Vintage'],
  ['minimalist', 'Minimalis'],
  ['typography', 'Tipografi'],
  ['cyberpunk', 'Futuristik'],
];

function TabAi({ desain, ubah, tambah, sisi }) {
  const [ide, setIde] = useState('');
  const [gaya, setGaya] = useState('streetwear');
  const [memuat, setMemuat] = useState(false);
  const [hasil, setHasil] = useState(null);
  const [galat, setGalat] = useState('');
  const slot = slotKosong(desain.lapisan);

  const buat = async () => {
    if (!ide.trim()) return setGalat('Tulis idenya dulu.');
    setMemuat(true);
    setGalat('');
    try {
      setHasil(await generateGraphicWithGemini(ide.trim(), gaya));
    } catch (err) {
      setGalat(err.message || 'Gemini gagal membuat gambar.');
    } finally {
      setMemuat(false);
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-tinta-lembut">Tulis ide gambar, AI membuatkan grafisnya.</p>
      <label className="block">
        <span className="text-sm font-semibold">Ide</span>
        <textarea
          rows={3}
          value={ide}
          onChange={(e) => setIde(e.target.value)}
          placeholder="Contoh: logo kopi gaya retro dengan gunung"
          className="mt-1.5 block w-full resize-y rounded-tombol border border-garis-kuat px-3.5 py-2.5 text-[15px] placeholder:text-tinta-redup focus-visible:border-brand-tua focus-visible:outline-none"
        />
      </label>
      <label className="block">
        <span className="text-sm font-semibold">Gaya</span>
        <select value={gaya} onChange={(e) => setGaya(e.target.value)} className="mt-1.5 block min-h-11 w-full rounded-tombol border border-garis-kuat bg-permukaan px-3 text-[15px]">
          {GAYA_AI.map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <Tombol penuh onClick={buat} memuat={memuat} teksMemuat="Membuat gambar...">
        Buat gambar
      </Tombol>
      {galat && <Pesan nada="bahaya">{galat}</Pesan>}

      {hasil && (
        <div className="space-y-3 border-t border-garis pt-5">
          <p className="font-semibold">{hasil.title}</p>
          <div
            className="flex h-36 items-center justify-center rounded-panel border border-garis p-2"
            style={{ background: 'repeating-conic-gradient(#e5e7eb 0% 25%, #ffffff 0% 50%) 0 0 / 12px 12px' }}
          >
            <img src={hasil.dataUrl} alt={hasil.title} className="max-h-full max-w-full object-contain" />
          </div>
          {slot ? (
            <Tombol penuh onClick={() => tambah({ ...lapisanGambar(hasil.dataUrl, slot, sisi), skala: 0.3 })}>
              Pasang di kaos
            </Tombol>
          ) : (
            <Pesan nada="peringatan">Sudah {MAKS_GAMBAR} gambar. Hapus salah satu dulu.</Pesan>
          )}
          {hasil.suggestedShirtColor && (
            <Tombol varian="kedua" penuh onClick={() => ubah({ warna: hasil.suggestedShirtColor, gradien: null })}>
              <span className="h-4 w-4 rounded-full border border-garis-kuat" style={{ backgroundColor: hasil.suggestedShirtColor }} aria-hidden="true" />
              Pakai warna kaos saran AI
            </Tombol>
          )}
        </div>
      )}
    </div>
  );
}

export default function PanelEditor({ desain, ubah, terpilihId, onPilih, sisi, setSisi, tab, setTab, denganAi = true }) {
  const terpilih = desain.lapisan.find((l) => l.id === terpilihId);

  const tambah = (lapisan) => {
    ubah({ lapisan: [...desain.lapisan, lapisan] });
    onPilih(lapisan.id);
  };
  const ubahLapisan = (id, patch) => ubah({ lapisan: desain.lapisan.map((l) => (l.id === id ? { ...l, ...patch } : l)) });
  const hapus = (id) => {
    ubah({ lapisan: desain.lapisan.filter((l) => l.id !== id) });
    onPilih(null);
  };

  const props = { desain, ubah, terpilih, terpilihId, onPilih, tambah, ubahLapisan, hapus, sisi, setSisi };
  const daftarTab = denganAi ? TAB : TAB.filter((t) => t.id !== 'ai');

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div role="tablist" aria-label="Alat desain" className="grid shrink-0 border-b border-garis" style={{ gridTemplateColumns: `repeat(${daftarTab.length}, 1fr)` }}>
        {daftarTab.map(({ id, label, Ikon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`tab-${id}`}
            aria-selected={tab === id}
            aria-controls="panel-alat"
            onClick={() => setTab(id)}
            className={`flex min-h-14 flex-col items-center justify-center gap-0.5 border-b-2 text-sm ${
              tab === id ? 'border-brand-tua font-bold text-tinta' : 'border-transparent font-medium text-tinta-lembut hover:text-tinta'
            }`}
          >
            <Ikon className="h-5 w-5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <div id="panel-alat" role="tabpanel" aria-labelledby={`tab-${tab}`} className="min-h-0 flex-1 overflow-y-auto p-5">
        {tab === 'warna' && <TabWarna {...props} />}
        {tab === 'teks' && <TabTeks {...props} />}
        {tab === 'gambar' && <TabGambar {...props} />}
        {tab === 'ai' && denganAi && <TabAi {...props} />}
      </div>
    </div>
  );
}

export { tabUntuk };
