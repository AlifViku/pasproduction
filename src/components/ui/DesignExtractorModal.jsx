import { useState, useEffect } from 'react';
import { extractArtwork } from '../../utils/imageUtils';
import { extractArtworkWithGemini } from '../../services/geminiService';
import { Dialog, Tombol, Pesan } from '../dasar';

// Hooks ada di komponen isi supaya jumlahnya selalu sama; modal tertutup cukup tidak dirender.
export default function DesignExtractorModal({ isOpen, originalImage, ...props }) {
  if (!isOpen || !originalImage) return null;
  return <IsiExtractor originalImage={originalImage} {...props} />;
}

const POTONG_DADA = { top: 22, bottom: 20, left: 18, right: 18 };
const POTONG_KETAT = { top: 28, bottom: 25, left: 24, right: 24 };
const TANPA_POTONG = { top: 0, bottom: 0, left: 0, right: 0 };

const LATAR_TRANSPARAN = { background: 'repeating-conic-gradient(#e5e7eb 0% 25%, #ffffff 0% 50%) 0 0 / 16px 16px' };

function Geser({ label, nilai, min, maks, onUbah }) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="angka font-semibold">{nilai}%</span>
      </span>
      <input type="range" min={min} max={maks} value={nilai} onChange={(e) => onUbah(parseInt(e.target.value, 10))} className="mt-1 w-full accent-brand-tua" />
    </label>
  );
}

function IsiExtractor({ onClose, originalImage, onApply }) {
  const [tampilan, setTampilan] = useState('hasil');
  const [potong, setPotong] = useState(POTONG_DADA);
  const [toleransi, setToleransi] = useState(48);
  const [hasil, setHasil] = useState(null);
  const [memproses, setMemproses] = useState(false);
  const [menganalisis, setMenganalisis] = useState(false);
  const [analisis, setAnalisis] = useState(null);
  const [galat, setGalat] = useState('');

  useEffect(() => {
    let batal = false;
    const jalankan = async () => {
      setMemproses(true);
      try {
        const gambar = await extractArtwork(originalImage, { crop: potong, tolerance: toleransi, mode: 'flood', removeWhiteOuter: true, autoTrim: true });
        if (!batal) setHasil(gambar);
      } catch (err) {
        if (!batal) setGalat(`Gambar gagal diproses: ${err.message}`);
      } finally {
        if (!batal) setMemproses(false);
      }
    };
    const jeda = setTimeout(jalankan, 60);
    return () => {
      batal = true;
      clearTimeout(jeda);
    };
  }, [originalImage, potong, toleransi]);

  const analisisGemini = async () => {
    setMenganalisis(true);
    setGalat('');
    try {
      const res = await extractArtworkWithGemini(originalImage);
      if (res?.crop) {
        setPotong(res.crop);
        setToleransi(res.suggestedTolerance);
        setAnalisis(res);
        setTampilan('hasil');
      }
    } catch (err) {
      setGalat(err.message || 'Gemini gagal menganalisis foto.');
    } finally {
      setMenganalisis(false);
    }
  };

  const terapkan = () => {
    if (!hasil) return;
    onApply(hasil);
    onClose();
  };

  return (
    <Dialog
      terbuka
      onTutup={onClose}
      lebar="max-w-4xl"
      judul="Bersihkan gambar"
      keterangan="Buang kain, kerah, dan latar supaya yang tertempel di kaos cuma desainnya."
      aksi={
        <>
          <Tombol varian="kedua" onClick={onClose}>
            Batal
          </Tombol>
          <Tombol onClick={terapkan} disabled={!hasil || memproses}>
            Pakai hasil ini
          </Tombol>
        </>
      }
    >
      <div className="grid gap-6 md:grid-cols-[1fr_18rem]">
        <div>
          <div role="tablist" aria-label="Tampilan" className="mb-3 inline-flex rounded-tombol border border-garis p-1">
            {[
              ['hasil', 'Hasil'],
              ['potong', 'Area potong'],
            ].map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tampilan === id}
                onClick={() => setTampilan(id)}
                className={`min-h-9 rounded-[3px] px-3 text-sm font-semibold ${tampilan === id ? 'bg-tinta text-white' : 'text-tinta-lembut hover:text-tinta'}`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative flex aspect-square max-h-[24rem] w-full items-center justify-center overflow-hidden rounded-panel border border-garis" style={LATAR_TRANSPARAN}>
            {memproses && (
              <p role="status" className="absolute inset-x-0 top-0 z-10 bg-permukaan/90 py-2 text-center text-sm text-tinta-lembut">
                Memproses...
              </p>
            )}
            {tampilan === 'hasil' ? (
              hasil && <img src={hasil} alt="Hasil pembersihan" className="max-h-full max-w-full object-contain p-4" />
            ) : (
              <div className="relative flex max-h-full max-w-full items-center justify-center">
                <img src={originalImage} alt="Foto asli" className="max-h-[22rem] max-w-full object-contain" />
                <div
                  className="pointer-events-none absolute border-2 border-dashed border-brand-tua"
                  style={{ top: `${potong.top}%`, bottom: `${potong.bottom}%`, left: `${potong.left}%`, right: `${potong.right}%` }}
                />
                <div className="absolute inset-x-0 top-0 bg-tinta/45" style={{ height: `${potong.top}%` }} />
                <div className="absolute inset-x-0 bottom-0 bg-tinta/45" style={{ height: `${potong.bottom}%` }} />
                <div className="absolute inset-y-0 left-0 bg-tinta/45" style={{ width: `${potong.left}%` }} />
                <div className="absolute inset-y-0 right-0 bg-tinta/45" style={{ width: `${potong.right}%` }} />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <Tombol varian="kedua" penuh onClick={analisisGemini} memuat={menganalisis} teksMemuat="Menganalisis...">
              Atur otomatis dengan AI
            </Tombol>
            {analisis && (
              <p className="mt-2 text-sm text-tinta-lembut">
                {analisis.artworkTitle}. {analisis.placementAdvice}
              </p>
            )}
          </div>

          <div>
            <p className="mb-2 text-sm font-semibold">Area potong</p>
            <div className="flex flex-wrap gap-2">
              <Tombol varian="kedua" onClick={() => setPotong(POTONG_DADA)}>
                Sablon dada
              </Tombol>
              <Tombol varian="kedua" onClick={() => setPotong(POTONG_KETAT)}>
                Ketat
              </Tombol>
              <Tombol varian="kedua" onClick={() => setPotong(TANPA_POTONG)}>
                Tanpa potong
              </Tombol>
            </div>
            <div className="mt-4 space-y-3">
              <Geser label="Atas" nilai={potong.top} min={0} maks={45} onUbah={(v) => setPotong({ ...potong, top: v })} />
              <Geser label="Bawah" nilai={potong.bottom} min={0} maks={45} onUbah={(v) => setPotong({ ...potong, bottom: v })} />
              <div className="grid grid-cols-2 gap-3">
                <Geser label="Kiri" nilai={potong.left} min={0} maks={40} onUbah={(v) => setPotong({ ...potong, left: v })} />
                <Geser label="Kanan" nilai={potong.right} min={0} maks={40} onUbah={(v) => setPotong({ ...potong, right: v })} />
              </div>
            </div>
          </div>

          <Geser label="Kekuatan hapus latar" nilai={toleransi} min={15} maks={85} onUbah={setToleransi} />

          {galat && <Pesan nada="bahaya">{galat}</Pesan>}
        </div>
      </div>
    </Dialog>
  );
}
