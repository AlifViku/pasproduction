import { Shirt } from 'lucide-react';
import { api, urlAset } from '../../lib/api';
import { tanggal, useMuat } from '../../lib/format';
import { KeadaanMemuat, KeadaanGalat, KeadaanKosong } from '../../components/dasar';
import { JudulHalaman } from '../../components/admin/Tabel';

const LENGAN = { short: 'Lengan pendek', long: 'Lengan panjang' };

// Hanya desain final (sudah dipesan); draft tetap milik pribadi pelanggan.
export default function AdminDesigns() {
  const { data, memuat, galat, muatUlang } = useMuat(() => api.get('/admin/desain', { per_halaman: 100 }));
  const desain = data?.data || [];

  return (
    <>
      <JudulHalaman judul="Desain" keterangan="Desain yang sudah dipesan pelanggan." />

      {memuat && !data ? (
        <KeadaanMemuat />
      ) : galat ? (
        <KeadaanGalat pesan={galat} onCobaLagi={muatUlang} />
      ) : desain.length === 0 ? (
        <KeadaanKosong judul="Belum ada desain" />
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {desain.map((d) => {
            const pratinjau = urlAset(d.pratinjau);
            return (
              <li key={d.id} className="overflow-hidden rounded-panel border border-garis bg-permukaan">
                <div className="flex aspect-square items-center justify-center bg-latar">
                  {pratinjau ? (
                    <img src={pratinjau} alt={`Pratinjau ${d.nama || `desain ${d.id}`}`} width="400" height="400" loading="lazy" className="h-full w-full object-contain" />
                  ) : (
                    <Shirt className="h-16 w-16 text-tinta-lembut" fill={d.warna_dasar || 'none'} strokeWidth={1.25} aria-hidden="true" />
                  )}
                </div>
                <div className="border-t border-garis p-3">
                  <p className="truncate font-semibold">{d.nama || `Desain ${d.id}`}</p>
                  <p className="truncate text-sm text-tinta-lembut">{d.pelanggan?.nama}</p>
                  <p className="text-sm text-tinta-lembut">
                    {LENGAN[d.tipe_lengan] ?? d.tipe_lengan} · {tanggal(d.dibuat_pada, { day: 'numeric', month: 'short' })}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
