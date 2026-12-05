import { useState } from 'react';
import { Shirt } from 'lucide-react';
import { api, urlAset } from '../../lib/api';
import { rupiah, tanggal, useMuat } from '../../lib/format';
import PembayaranModal from '../../components/ui/PembayaranModal';
import { Tombol, TautanTombol, LabelStatus, KeadaanMemuat, KeadaanGalat, KeadaanKosong } from '../../components/dasar';

// Pratinjau desain (gambar kanvas saat disimpan); desain lama tanpa pratinjau memakai ikon kaos berwarna.
export function GambarDesain({ desain, besar = false }) {
  const pratinjau = urlAset(desain?.pratinjau);
  const ukuran = besar ? 'h-28 w-28' : 'h-16 w-16';
  return (
    <div className={`flex ${ukuran} shrink-0 items-center justify-center overflow-hidden rounded-panel border border-garis bg-latar`}>
      {pratinjau ? (
        <img src={pratinjau} alt="" className="h-full w-full object-contain" />
      ) : (
        <Shirt className={besar ? 'h-16 w-16' : 'h-10 w-10'} fill={desain?.warna_dasar || 'none'} strokeWidth={1.25} aria-hidden="true" />
      )}
    </div>
  );
}

// Isi awal form Buat pesanan untuk pesan ulang: desain, bahan, sablon, dan ukuran yang sama.
export const pesanLagi = (o) => ({
  designId: o.desain_id,
  ulang: {
    kode: o.kode_pesanan,
    jenis_bahan: o.jenis_bahan,
    jenis_sablon: o.jenis_sablon,
    items: (o.detail ?? []).map(({ tipe_ukuran, ukuran, panjang_badan, lebar_dada, panjang_lengan, lebar_bahu, kuantitas }) =>
      tipe_ukuran === 'standard' ? { tipe_ukuran, ukuran, kuantitas } : { tipe_ukuran, panjang_badan, lebar_dada, panjang_lengan, lebar_bahu, kuantitas },
    ),
  },
});

export const perluBayar = (o) => o.status_pesanan === 'Menunggu Pembayaran' && o.total_dibayar === 0;
export const bisaLunasi = (o) => o.total_dibayar > 0 && o.sisa_tagihan > 0 && o.status_pesanan !== 'Dibatalkan';

function KartuPesanan({ order, onBayar }) {
  return (
    <li className="rounded-panel border border-garis bg-permukaan p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 gap-4">
          <GambarDesain desain={order.desain} />
          <div className="min-w-0">
            <h2 className="text-lg font-bold">{order.produk?.nama_produk ?? 'Kaos'}</h2>
            <p className="angka text-sm text-tinta-lembut">
              {order.kode_pesanan} · {tanggal(order.tanggal_pesanan)}
            </p>
            <p className="angka mt-1 font-semibold">{rupiah(order.total_harga)}</p>
          </div>
        </div>
        <LabelStatus status={order.status_pesanan} />
      </div>

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        {order.desain_id && (
          <TautanTombol varian="teks" to="/order" state={pesanLagi(order)}>
            Pesan lagi
          </TautanTombol>
        )}
        <TautanTombol varian="kedua" to={`/status/${order.id}`}>
          Detail pesanan
        </TautanTombol>
        {perluBayar(order) && <Tombol onClick={() => onBayar(order)}>Bayar sekarang</Tombol>}
        {bisaLunasi(order) && <Tombol onClick={() => onBayar(order)}>Lunasi sisa</Tombol>}
      </div>
    </li>
  );
}

export default function OrderStatus() {
  const { data, memuat, galat, muatUlang } = useMuat(() => api.get('/pesanan'));
  const orders = data?.data ?? [];
  const [orderBayar, setOrderBayar] = useState(null);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8 lg:py-14">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Pesanan saya</h1>

      <div className="mt-8">
        {memuat && !data ? (
          <KeadaanMemuat teks="Memuat pesanan..." />
        ) : galat ? (
          <KeadaanGalat pesan={galat} onCobaLagi={muatUlang} />
        ) : orders.length === 0 ? (
          <KeadaanKosong
            judul="Belum ada pesanan"
            keterangan="Rancang kaos di editor, lalu pesan dari sana."
            aksi={<TautanTombol to="/design">Rancang kaos</TautanTombol>}
          />
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => (
              <KartuPesanan key={order.id} order={order} onBayar={setOrderBayar} />
            ))}
          </ul>
        )}
      </div>

      {orderBayar && <PembayaranModal isOpen order={orderBayar} onClose={() => setOrderBayar(null)} onSelesai={muatUlang} />}
    </div>
  );
}
