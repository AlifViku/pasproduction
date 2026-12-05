import { useStore } from '../../store/useStore';
import { api } from '../../lib/api';
import { tanggal, useMuat } from '../../lib/format';
import { Panel, LabelStatus, TautanTombol, KeadaanMemuat, KeadaanGalat, KeadaanKosong, kelasTombol } from '../../components/dasar';
import { Link } from 'react-router-dom';

const STATUS_AKHIR = ['Selesai', 'Dibatalkan'];

export default function CustomerDashboard() {
  const currentUser = useStore((s) => s.currentUser);
  const { data, memuat, galat, muatUlang } = useMuat(() => api.get('/pesanan'));

  const pesanan = data?.data ?? [];
  const jumlahAktif = pesanan.filter((p) => !STATUS_AKHIR.includes(p.status_pesanan)).length;
  const terbaru = pesanan.slice(0, 5);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 lg:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-extrabold sm:text-4xl">Halo, {currentUser.nama.split(' ')[0]}</h1>
        <TautanTombol to="/design">Rancang kaos baru</TautanTombol>
      </div>

      {!memuat && !galat && (
        <dl className="mt-8 grid grid-cols-2 gap-5 border-y border-garis py-6 sm:max-w-md">
          <div className="flex flex-col-reverse gap-1">
            <dt className="text-sm text-tinta-lembut">pesanan aktif</dt>
            <dd className="angka text-3xl font-extrabold">{jumlahAktif}</dd>
          </div>
          <div className="flex flex-col-reverse gap-1">
            <dt className="text-sm text-tinta-lembut">total pesanan</dt>
            <dd className="angka text-3xl font-extrabold">{pesanan.length}</dd>
          </div>
        </dl>
      )}

      <Panel
        judul="Pesanan terakhir"
        className="mt-8"
        aksi={
          pesanan.length > 0 && (
            <Link to="/status" className={kelasTombol({ varian: 'teks' })}>
              Lihat semua
            </Link>
          )
        }
      >
        {memuat ? (
          <KeadaanMemuat teks="Memuat pesanan..." />
        ) : galat ? (
          <KeadaanGalat pesan={galat} onCobaLagi={muatUlang} />
        ) : terbaru.length === 0 ? (
          <KeadaanKosong
            judul="Belum ada pesanan"
            keterangan="Rancang kaos di editor, lalu pesan dari sana."
            aksi={<TautanTombol to="/design">Rancang kaos</TautanTombol>}
          />
        ) : (
          <ul className="-my-3 divide-y divide-garis">
            {terbaru.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
                <div className="min-w-0">
                  <p className="font-semibold">
                    {p.produk?.nama_produk ?? 'Kaos'} <span className="angka font-normal text-tinta-lembut">· {p.total_kuantitas} pcs</span>
                  </p>
                  <p className="angka text-sm text-tinta-lembut">
                    {p.kode_pesanan} · {tanggal(p.tanggal_pesanan)}
                  </p>
                </div>
                <LabelStatus status={p.status_pesanan} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
