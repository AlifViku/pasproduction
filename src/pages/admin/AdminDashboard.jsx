import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { rupiah, tanggal, useMuat } from '../../lib/format';
import { LabelStatus, KeadaanMemuat, KeadaanGalat, KeadaanKosong, kelasTombol } from '../../components/dasar';
import { JudulHalaman, Tabel, BarisKeadaan, sel } from '../../components/admin/Tabel';

// Tahap yang dihitung "sedang diproduksi": setelah bayar diterima, sebelum selesai.
const TAHAP_PRODUKSI = ['Pembayaran Diterima', 'Desain Direview', 'Pemotongan Kain', 'Sablon/Bordir', 'Penjahitan', 'Quality Control', 'Siap Dikirim'];

export default function AdminDashboard() {
  const { data, memuat, galat, muatUlang } = useMuat(() => api.get('/admin/dashboard'));
  const pesanan = data?.pesanan_terbaru?.data || data?.pesanan_terbaru || [];
  const perStatus = data?.jumlah_per_status ?? {};
  const diproduksi = TAHAP_PRODUKSI.reduce((n, s) => n + (perStatus[s] ?? 0), 0);

  const angka = [
    { label: 'pendapatan masuk', nilai: rupiah(data?.total_pendapatan) },
    { label: 'total pesanan', nilai: data?.total_pesanan },
    { label: 'sedang diproduksi', nilai: diproduksi },
    { label: 'belum lunas', nilai: data?.belum_lunas, ke: '/admin/payments' },
  ];

  return (
    <>
      <JudulHalaman judul="Ringkasan" />

      {memuat && !data ? (
        <KeadaanMemuat />
      ) : galat ? (
        <KeadaanGalat pesan={galat} onCobaLagi={muatUlang} />
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-y border-garis py-6 md:grid-cols-4">
            {angka.map((a) => (
              <div key={a.label} className="flex min-w-0 flex-col-reverse gap-1">
                <dt className="text-sm text-tinta-lembut">
                  {a.ke ? (
                    <Link to={a.ke} className="underline underline-offset-4 hover:text-tinta">
                      {a.label}
                    </Link>
                  ) : (
                    a.label
                  )}
                </dt>
                <dd className="angka truncate text-2xl font-extrabold sm:text-3xl">{a.nilai}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-10" aria-labelledby="judul-tahap">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 id="judul-tahap" className="text-lg font-bold">
                Jumlah pesanan per tahap
              </h2>
              <Link to="/admin/status" className={kelasTombol({ varian: 'teks' })}>
                Buka papan produksi
              </Link>
            </div>
            <ol className="grid grid-cols-2 gap-px overflow-hidden rounded-panel border border-garis bg-garis md:grid-cols-5">
              {Object.entries(perStatus).map(([status, jumlah]) => (
                <li key={status} className={`bg-permukaan px-4 py-3 ${jumlah === 0 ? 'text-tinta-lembut' : ''}`}>
                  <p className="text-sm">{status}</p>
                  <p className={`angka text-xl ${jumlah === 0 ? 'font-medium' : 'font-extrabold'}`}>{jumlah}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-10" aria-labelledby="judul-terbaru">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 id="judul-terbaru" className="text-lg font-bold">
                Pesanan terbaru
              </h2>
              {pesanan.length > 0 && (
                <Link to="/admin/orders" className={kelasTombol({ varian: 'teks' })}>
                  Semua pesanan
                </Link>
              )}
            </div>
            <Tabel kepala={['Kode', 'Pelanggan', 'Tanggal', { teks: 'Total', kanan: true }, 'Status']}>
              {pesanan.length === 0 ? (
                <BarisKeadaan kolom={5}>
                  <KeadaanKosong judul="Belum ada pesanan" />
                </BarisKeadaan>
              ) : (
                pesanan.map((p) => (
                  <tr key={p.id}>
                    <td className={`${sel} angka whitespace-nowrap font-semibold`}>{p.kode_pesanan}</td>
                    <td className={sel}>{p.pelanggan?.nama}</td>
                    <td className={`${sel} whitespace-nowrap text-tinta-lembut`}>{tanggal(p.tanggal_pesanan)}</td>
                    <td className={`${sel} angka whitespace-nowrap text-right`}>{rupiah(p.total_harga)}</td>
                    <td className={sel}>
                      <LabelStatus status={p.status_pesanan} />
                    </td>
                  </tr>
                ))
              )}
            </Tabel>
          </section>
        </>
      )}
    </>
  );
}
