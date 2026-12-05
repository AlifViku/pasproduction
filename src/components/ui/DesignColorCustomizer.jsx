import { useState, useEffect } from 'react';
import { extractImagePalette, replaceColorInImage, addContourOutline, invertDarkAndLight } from '../../utils/imageUtils';
import { Tombol, Pesan } from '../dasar';

const WARNA_CEPAT = ['#ffffff', '#111111', '#facc15', '#ef4444', '#38bdf8', '#22c55e', '#a855f7', '#fb923c'];

function KotakWarna({ warna, terpilih, onPilih, label }) {
  return (
    <button
      type="button"
      onClick={onPilih}
      aria-label={label}
      aria-pressed={terpilih}
      title={label}
      className={`h-8 w-8 rounded-tombol border ${terpilih ? 'border-tinta ring-2 ring-tinta ring-offset-2' : 'border-garis-kuat/50'}`}
      style={{ backgroundColor: warna }}
    />
  );
}

// Ubah warna di dalam gambar, tambah garis tepi, atau balik gelap-terang.
// Selalu bekerja dari currentImage; originalImage dipakai untuk kembali ke awal.
export default function DesignColorCustomizer({ currentImage, originalImage, onUpdateImage }) {
  const [palet, setPalet] = useState([]);
  const [warnaDipilih, setWarnaDipilih] = useState(null);
  const [warnaPengganti, setWarnaPengganti] = useState('#ffffff');
  const [memproses, setMemproses] = useState(false);
  const [garisTepi, setGarisTepi] = useState(false);
  const [warnaTepi, setWarnaTepi] = useState('#ffffff');
  const [tebalTepi, setTebalTepi] = useState(4);
  const [galat, setGalat] = useState('');

  useEffect(() => {
    if (!currentImage) return;
    let batal = false;
    extractImagePalette(currentImage)
      .then((warna) => {
        if (batal) return;
        setPalet(warna);
        setWarnaDipilih(warna[0] ?? null);
      })
      .catch(() => {});
    return () => {
      batal = true;
    };
  }, [currentImage]);

  const jalankan = async (proses) => {
    setMemproses(true);
    setGalat('');
    try {
      onUpdateImage(await proses());
    } catch (err) {
      setGalat(`Gagal mengubah gambar: ${err?.message || 'coba unggah ulang.'}`);
    } finally {
      setMemproses(false);
    }
  };

  const gantiWarna = () => warnaDipilih && jalankan(() => replaceColorInImage(currentImage, warnaDipilih.rgb, warnaPengganti, 45));

  const aturTepi = (aktif, warna = warnaTepi, tebal = tebalTepi) => {
    setGarisTepi(aktif);
    if (aktif) jalankan(() => addContourOutline(currentImage, { strokeColor: warna, thickness: tebal }));
    else if (originalImage) onUpdateImage(originalImage);
  };

  const kembalikan = () => {
    setGarisTepi(false);
    if (originalImage) onUpdateImage(originalImage);
  };

  if (!currentImage) return null;

  return (
    <details className="group rounded-panel border border-garis">
      <summary className="flex min-h-11 items-center justify-between px-3.5 text-[15px] font-semibold marker:content-none">
        Ubah warna gambar
        <span aria-hidden="true" className="text-tinta-lembut transition-transform group-open:rotate-180">
          ▾
        </span>
      </summary>

      <div className="space-y-5 border-t border-garis p-3.5">
        {palet.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-semibold">Warna di gambar</p>
            <div className="flex flex-wrap gap-2">
              {palet.map((w) => (
                <KotakWarna
                  key={w.hex}
                  warna={w.hex}
                  label={`${w.name} ${w.hex}`}
                  terpilih={warnaDipilih?.hex === w.hex}
                  onPilih={() => {
                    setWarnaDipilih(w);
                    setWarnaPengganti(w.hex);
                  }}
                />
              ))}
            </div>
            {warnaDipilih && (
              <>
                <p className="mb-2 mt-4 text-sm font-semibold">Ganti jadi</p>
                <div className="flex flex-wrap items-center gap-2">
                  {WARNA_CEPAT.map((w) => (
                    <KotakWarna key={w} warna={w} label={w} terpilih={warnaPengganti === w} onPilih={() => setWarnaPengganti(w)} />
                  ))}
                  <input
                    type="color"
                    value={warnaPengganti}
                    onChange={(e) => setWarnaPengganti(e.target.value)}
                    aria-label="Warna lain"
                    className="h-8 w-8 cursor-pointer rounded-tombol border border-garis-kuat/50 bg-transparent p-0"
                  />
                </div>
                <Tombol varian="kedua" className="mt-3" onClick={gantiWarna} memuat={memproses} teksMemuat="Mengubah...">
                  Ganti warna
                </Tombol>
              </>
            )}
          </div>
        )}

        <div>
          <label className="flex min-h-11 items-center gap-2 text-[15px] font-semibold">
            <input type="checkbox" checked={garisTepi} onChange={(e) => aturTepi(e.target.checked)} className="h-4 w-4 accent-brand-tua" />
            Garis tepi
          </label>
          <p className="text-sm text-tinta-lembut">Supaya gambar gelap tetap kelihatan di kaos gelap.</p>
          {garisTepi && (
            <div className="mt-3 space-y-3">
              <div className="flex flex-wrap gap-2">
                {['#ffffff', '#111111', '#facc15', '#38bdf8'].map((w) => (
                  <KotakWarna
                    key={w}
                    warna={w}
                    label={`Tepi ${w}`}
                    terpilih={warnaTepi === w}
                    onPilih={() => {
                      setWarnaTepi(w);
                      aturTepi(true, w, tebalTepi);
                    }}
                  />
                ))}
              </div>
              <label className="block text-sm">
                <span className="flex justify-between">
                  Tebal <span className="angka font-semibold">{tebalTepi}px</span>
                </span>
                <input
                  type="range"
                  min="2"
                  max="8"
                  value={tebalTepi}
                  onChange={(e) => {
                    const v = parseInt(e.target.value, 10);
                    setTebalTepi(v);
                    aturTepi(true, warnaTepi, v);
                  }}
                  className="mt-1 w-full accent-brand-tua"
                />
              </label>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <Tombol varian="kedua" onClick={() => jalankan(() => invertDarkAndLight(currentImage))} disabled={memproses}>
            Balik gelap-terang
          </Tombol>
          <Tombol varian="teks" onClick={kembalikan} disabled={memproses}>
            Kembalikan asli
          </Tombol>
        </div>

        {galat && <Pesan nada="bahaya">{galat}</Pesan>}
      </div>
    </details>
  );
}
