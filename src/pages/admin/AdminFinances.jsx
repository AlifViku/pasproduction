import { useState } from 'react';
import { api } from '../../lib/api';
import { rupiah, tanggal, labelSkema, labelUkuran, useMuat } from '../../lib/format';
import { Isian, Tombol, Pesan, LabelStatus, KeadaanMemuat, KeadaanGalat, KeadaanKosong } from '../../components/dasar';
import { JudulHalaman, Tabel, BarisKeadaan, sel } from '../../components/admin/Tabel';

const NAMA_KANAL = { qris: 'QRIS', va_bca: 'VA BCA', va_mandiri: 'VA Mandiri', ewallet: 'E-wallet' };

// jsPDF cukup besar, jadi baru dimuat saat tombol unduh ditekan.
async function unduhLaporanPesanan(periode) {
  const [{ default: jsPDF }, { default: autoTable }, res] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    api.get('/admin/pesanan', { per_halaman: 500, ...periode }),
  ]);
  const doc = new jsPDF({ orientation: 'landscape' });
  doc.text('Laporan Pesanan PAS Production', 14, 15);
  autoTable(doc, {
    startY: 22,
    head: [['Kode', 'Tanggal', 'Pelanggan', 'Produk', 'Ukuran', 'Jumlah', 'Total', 'Status']],
    body: res.data.map((o) => [
      o.kode_pesanan,
      tanggal(o.tanggal_pesanan),
      o.pelanggan?.nama || '-',
      o.produk?.nama_produk || '-',
      (o.detail || []).map((d) => `${d.kuantitas}x ${labelUkuran(d)}`).join(', '),
      `${o.total_kuantitas} pcs`,
      rupiah(o.total_harga),
      o.status_pesanan,
    ]),
  });
  doc.save('Laporan_Pesanan_PAS_Production.pdf');
}

export default function AdminFinances() {
  const [dari, setDari] = useState('');
  const [sampai, setSampai] = useState('');
  const periode = { dari, sampai };
  const { data, memuat, galat, muatUlang } = useMuat(
    () => Promise.all([api.get('/admin/keuangan', periode), api.get('/admin/pembayaran', { per_halaman: 500, ...periode })]),
    [dari, sampai],
  );
  const ringkasan = data?.[0];
  const transaksi = data?.[1].data || [];
  const [mengunduh, setMengunduh] = useState(false);
  const [galatUnduh, setGalatUnduh] = useState('');

  const unduh = async () => {
    setMengunduh(true);
    setGalatUnduh('');
    try {
      await unduhLaporanPesanan(periode);
    } catch (err) {
      setGalatUnduh(err.message);
    } finally {
      setMengunduh(false);
    }
  };

  const angka = [
    { label: 'pendapatan masuk', nilai: rupiah(ringkasan?.total_pendapatan) },
    { label: 'transaksi berhasil', nilai: ringkasan?.total_transaksi_berhasil },
    { label: 'sisa tagihan pelanggan', nilai: rupiah(ringkasan?.total_piutang) },
    { label: 'rata-rata nilai pesanan', nilai: rupiah(ringkasan?.rata_rata_nilai_order) },
  ];

  return (
    <>
      <JudulHalaman
        judul="Keuangan"
        aksi={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Tombol varian="kedua" onClick={() => window.print()}>
              Cetak halaman
            </Tombol>
            <Tombol varian="kedua" memuat={mengunduh} teksMemuat="Menyiapkan PDF..." onClick={unduh}>
              Unduh laporan pesanan (PDF)
            </Tombol>
          </div>
        }
      />
      {galatUnduh && <Pesan nada="bahaya" className="mb-4">{galatUnduh}</Pesan>}

      <div className="mb-6 flex flex-wrap items-end gap-3 print:hidden">
        <Isian label="Dari tanggal" type="date" value={dari} max={sampai || undefined} onChange={(e) => setDari(e.target.value)} className="w-44" />
        <Isian label="Sampai tanggal" type="date" value={sampai} min={dari || undefined} onChange={(e) => setSampai(e.target.value)} className="w-44" />
        {(dari || sampai) && (
          <Tombol varian="teks" onClick={() => { setDari(''); setSampai(''); }}>
            Semua tanggal
          </Tombol>
        )}
      </div>
      {(dari || sampai) && (
        <p className="mb-4 hidden text-sm print:block">
          Periode: {dari ? tanggal(dari) : 'awal'} sampai {sampai ? tanggal(sampai) : 'sekarang'}
        </p>
      )}

      {memuat && !data ? (
        <KeadaanMemuat />
      ) : galat ? (
        <KeadaanGalat pesan={galat} onCobaLagi={muatUlang} />
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-garis py-6 md:grid-cols-4">
            {angka.map((a) => (
              <div key={a.label} className="flex min-w-0 flex-col-reverse gap-1">
                <dt className="text-sm text-tinta-lembut">{a.label}</dt>
                <dd className="angka truncate text-2xl font-extrabold">{a.nilai}</dd>
              </div>
            ))}
          </dl>

          <h2 className="mb-3 mt-10 text-lg font-bold">
            Transaksi <span className="angka font-medium text-tinta-lembut">({transaksi.length})</span>
          </h2>
          <Tabel kepala={['Tanggal', 'Pesanan', 'Pelanggan', 'Jenis', 'Kanal', { teks: 'Nominal', kanan: true }, 'Status']}>
            {transaksi.length === 0 ? (
              <BarisKeadaan kolom={7}>
                <KeadaanKosong judul="Belum ada transaksi" />
              </BarisKeadaan>
            ) : (
              transaksi.map((t) => (
                <tr key={t.id}>
                  <td className={`${sel} whitespace-nowrap text-tinta-lembut`}>
                    {tanggal(t.tanggal_bayar || t.dibuat_pada, { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className={`${sel} angka whitespace-nowrap font-semibold`}>{t.pesanan?.kode_pesanan}</td>
                  <td className={`${sel} min-w-36`}>{t.pelanggan?.nama}</td>
                  <td className={`${sel} whitespace-nowrap`}>{labelSkema[t.skema_pembayaran] ?? t.skema_pembayaran}</td>
                  <td className={`${sel} whitespace-nowrap text-tinta-lembut`}>{NAMA_KANAL[t.kanal_pembayaran] ?? t.kanal_pembayaran ?? '-'}</td>
                  <td className={`${sel} angka whitespace-nowrap text-right font-semibold`}>{rupiah(t.nominal_bayar)}</td>
                  <td className={sel}>
                    <LabelStatus status={t.status_pembayaran} />
                  </td>
                </tr>
              ))
            )}
          </Tabel>
        </>
      )}
    </>
  );
}
