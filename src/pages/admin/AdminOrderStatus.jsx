import { useState } from 'react';
import { api } from '../../lib/api';
import { useMuat } from '../../lib/format';
import { Tombol, GarisTahap, alurProduksi, KeadaanMemuat, KeadaanGalat, KeadaanKosong } from '../../components/dasar';
import { JudulHalaman } from '../../components/admin/Tabel';

export default function AdminOrderStatus() {
  const { data, memuat, galat, muatUlang } = useMuat(() =>
    Promise.all([api.get('/admin/pesanan', { per_halaman: 500 }), api.get('/katalog')]),
  );
  const [memproses, setMemproses] = useState(null);
  const [galatBaris, setGalatBaris] = useState({});

  // Alur mengikuti urutan status di backend, dari pembayaran diterima sampai selesai.
  const semuaStatus = data?.[1].status_pesanan || [];
  const alur = alurProduksi(semuaStatus);
  const aktif = (data?.[0].data || []).filter((o) => alur.includes(o.status_pesanan) && o.status_pesanan !== 'Selesai');

  const majukan = async (o, berikutnya) => {
    setMemproses(o.id);
    setGalatBaris((g) => ({ ...g, [o.id]: '' }));
    try {
      await api.put(`/admin/pesanan/${o.id}/status`, { status: berikutnya });
      await muatUlang();
    } catch (err) {
      setGalatBaris((g) => ({ ...g, [o.id]: err.message }));
    } finally {
      setMemproses(null);
    }
  };

  return (
    <>
      <JudulHalaman judul="Produksi" keterangan="Pelanggan dapat WhatsApp tiap kali tahapnya maju." />

      {memuat && !data ? (
        <KeadaanMemuat />
      ) : galat ? (
        <KeadaanGalat pesan={galat} onCobaLagi={muatUlang} />
      ) : aktif.length === 0 ? (
        <KeadaanKosong judul="Tidak ada pesanan di produksi" keterangan="Pesanan masuk ke sini setelah dibayar." />
      ) : (
        <ul className="divide-y divide-garis rounded-panel border border-garis bg-permukaan">
          {aktif.map((o) => {
            const posisi = alur.indexOf(o.status_pesanan);
            const berikutnya = alur[posisi + 1];
            return (
              <li key={o.id} className="grid gap-4 p-5 md:grid-cols-[1fr_16rem_auto] md:items-center">
                <div className="min-w-0">
                  <p className="font-bold">{o.status_pesanan}</p>
                  <p className="text-sm text-tinta-lembut">
                    <span className="angka">{o.kode_pesanan}</span> · {o.pelanggan?.nama} · {o.produk?.nama_produk},{' '}
                    <span className="angka">{o.total_kuantitas} pcs</span>
                  </p>
                </div>
                <GarisTahap alur={alur} status={o.status_pesanan} />
                <div className="md:text-right">
                  <Tombol
                    varian="kedua"
                    memuat={memproses === o.id}
                    teksMemuat="Menyimpan..."
                    onClick={() => majukan(o, berikutnya)}
                    className="w-full md:w-auto"
                  >
                    Lanjut ke {berikutnya}
                  </Tombol>
                  {galatBaris[o.id] && <p className="mt-1.5 text-sm font-medium text-bahaya">{galatBaris[o.id]}</p>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
