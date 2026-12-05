import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { rupiah, tanggal, useMuat } from '../../lib/format';
import { Isian, Pilihan, LabelStatus, KeadaanMemuat, KeadaanGalat, KeadaanKosong, kelasTombol } from '../../components/dasar';
import { JudulHalaman, Tabel, BarisKeadaan, sel } from '../../components/admin/Tabel';

export function keteranganBayar(o) {
  if (o.total_dibayar <= 0) return 'Belum bayar';
  if (o.sisa_tagihan > 0) return `Sisa ${rupiah(o.sisa_tagihan)}`;
  return 'Lunas';
}

export default function AdminOrders() {
  const { data, memuat, galat, muatUlang } = useMuat(() =>
    Promise.all([api.get('/admin/pesanan', { per_halaman: 500 }), api.get('/katalog')]),
  );
  const orders = data?.[0].data || [];
  const semuaStatus = data?.[1].status_pesanan || [];
  const [cari, setCari] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const kata = cari.trim().toLowerCase();
  const tampil = orders.filter(
    (o) =>
      (!filterStatus || o.status_pesanan === filterStatus) &&
      (!kata || o.kode_pesanan.toLowerCase().includes(kata) || o.pelanggan?.nama?.toLowerCase().includes(kata)),
  );

  return (
    <>
      <JudulHalaman judul="Pesanan" />

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_16rem]">
        <Isian label="Cari kode atau nama" type="search" value={cari} onChange={(e) => setCari(e.target.value)} />
        <Pilihan label="Status" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">Semua status</option>
          {semuaStatus.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Pilihan>
      </div>

      <Tabel kepala={['Pesanan', 'Pelanggan', 'Produk', { teks: 'Total', kanan: true }, 'Status', '']}>
        {memuat && !data ? (
          <BarisKeadaan kolom={6}>
            <KeadaanMemuat teks="Memuat pesanan..." />
          </BarisKeadaan>
        ) : galat ? (
          <BarisKeadaan kolom={6}>
            <KeadaanGalat pesan={galat} onCobaLagi={muatUlang} />
          </BarisKeadaan>
        ) : tampil.length === 0 ? (
          <BarisKeadaan kolom={6}>
            <KeadaanKosong judul={orders.length === 0 ? 'Belum ada pesanan' : 'Tidak ada yang cocok'} />
          </BarisKeadaan>
        ) : (
          tampil.map((o) => (
            <tr key={o.id}>
              <td className={sel}>
                <Link to={`/admin/orders/${o.id}`} className="angka whitespace-nowrap font-semibold text-brand-tua underline underline-offset-4 hover:decoration-2">
                  {o.kode_pesanan}
                </Link>
                <p className="whitespace-nowrap text-sm text-tinta-lembut">{tanggal(o.tanggal_pesanan)}</p>
              </td>
              <td className={`${sel} min-w-32`}>{o.pelanggan?.nama}</td>
              <td className={`${sel} min-w-40`}>
                {o.produk?.nama_produk} <span className="angka text-tinta-lembut">· {o.total_kuantitas} pcs</span>
              </td>
              <td className={`${sel} whitespace-nowrap text-right`}>
                <p className="angka font-semibold">{rupiah(o.total_harga)}</p>
                <p className="text-sm text-tinta-lembut">{keteranganBayar(o)}</p>
              </td>
              <td className={sel}>
                <LabelStatus status={o.status_pesanan} />
              </td>
              <td className={`${sel} text-right`}>
                <Link to={`/admin/orders/${o.id}`} className={kelasTombol({ varian: 'teks', className: 'whitespace-nowrap' })} aria-label={`Detail ${o.kode_pesanan}`}>
                  Detail
                </Link>
              </td>
            </tr>
          ))
        )}
      </Tabel>
    </>
  );
}
