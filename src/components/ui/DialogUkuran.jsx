import { Dialog } from '../dasar';
import { NAMA_UKUR, cm, gambarPanduan, namaLengan, ukuranBadan } from '../../lib/ukuran';

// Ukuran badan satu size (LD, LB, PB, PL, ...) plus gambar panduan sesuai model lengan.
// size kosong = hanya gambar panduan (dipakai tombol "Lihat panduan ukuran").
export default function DialogUkuran({ terbuka, onTutup, lengan, size }) {
  const ukuran = size ? ukuranBadan(lengan, size) : null;

  return (
    <Dialog
      terbuka={terbuka}
      onTutup={onTutup}
      judul={size ? `Ukuran ${size}` : 'Panduan ukuran'}
      keterangan={`Kaos ${namaLengan(lengan)}, dalam cm`}
      lebar="max-w-2xl"
    >
      {ukuran && (
        <dl className="mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-garis bg-garis sm:grid-cols-5">
          {Object.entries(ukuran).map(([kode, nilai]) => (
            <div key={kode} className="bg-permukaan px-3 py-2.5">
              <dt className="text-sm text-tinta-lembut">
                <abbr title={NAMA_UKUR[kode]} className="font-bold text-tinta no-underline">
                  {kode}
                </abbr>{' '}
                {NAMA_UKUR[kode].toLowerCase()}
              </dt>
              <dd className="angka text-xl font-extrabold">{cm(nilai)}</dd>
            </div>
          ))}
        </dl>
      )}
      <img
        src={gambarPanduan(lengan)}
        alt={`Tabel ukuran kaos ${namaLengan(lengan)} dari XS sampai 4XL, dalam sentimeter`}
        width="1080"
        height="975"
        className="h-auto w-full"
      />
    </Dialog>
  );
}
