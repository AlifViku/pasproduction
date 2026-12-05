import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { api } from '../../lib/api';
import { useMuat } from '../../lib/format';
import { desainKeEditor } from '../../lib/desain';
import AdeganKaos from '../../components/kaos3d/AdeganKaos';
import DialogUkuran from '../../components/ui/DialogUkuran';
import { cm, ukurDetail } from '../../lib/ukuran';
import { Pesan, LabelStatus, KeadaanMemuat, KeadaanGalat, kelasTombol } from '../../components/dasar';

const LABEL_LENGAN = { short: 'Lengan pendek', long: 'Lengan panjang' };

function PilihSisi({ sisi, onUbah }) {
  return (
    <div role="radiogroup" aria-label="Sisi kaos" className="inline-flex rounded-tombol border border-garis bg-permukaan p-1 shadow-melayang">
      {[
        ['front', 'Depan'],
        ['back', 'Belakang'],
      ].map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="radio"
          aria-checked={sisi === id}
          onClick={() => onUbah(id)}
          className={`min-h-10 min-w-24 rounded-[3px] px-4 text-[15px] font-semibold ${sisi === id ? 'bg-tinta text-white' : 'text-tinta-lembut hover:text-tinta'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// Kartu satu baris ukuran: size dan jumlah, lalu LD, LB, PB, PL. Kartu terpilih menentukan angka di garis ukur 3D.
function KartuUkuran({ d, lengan, terpilih, onPilih }) {
  const ukur = ukurDetail(d, lengan);
  return (
    <button
      type="button"
      aria-pressed={terpilih}
      onClick={onPilih}
      className={`w-full rounded-panel border p-3 text-left transition-colors duration-[120ms] ${
        terpilih ? 'border-brand-tua bg-brand-muda shadow-[inset_0_0_0_1px_var(--color-brand-tua)]' : 'border-garis hover:border-garis-kuat'
      }`}
    >
      <span className="flex justify-between gap-3">
        <span className={`font-bold ${terpilih ? 'text-brand-tua' : ''}`}>{d.tipe_ukuran === 'standard' ? `Size ${d.ukuran}` : 'Ukuran custom'}</span>
        <span className="angka text-sm font-semibold text-tinta-lembut">{d.kuantitas} pcs</span>
      </span>
      {ukur && (
        <span className="mt-2 grid grid-cols-4 gap-1 text-center">
          {Object.entries(ukur).map(([kode, nilai]) => (
            <span key={kode} className="rounded-tombol bg-permukaan px-1 py-1">
              <span className="block text-xs font-semibold text-tinta-lembut">{kode}</span>
              <span className="angka block font-bold">{cm(nilai)}</span>
            </span>
          ))}
        </span>
      )}
    </button>
  );
}

function RincianPesanan({ order, desain, lengan, dipilih, onPilih, garis, onGaris }) {
  const teks = desain.lapisan.filter((l) => l.jenis === 'teks');
  const [lihatPanduan, setLihatPanduan] = useState(false);
  const detailTerpilih = order.detail?.[dipilih];
  return (
    <div className="space-y-6 p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">{order.produk?.nama_produk ?? 'Kaos'}</h2>
          <LabelStatus status={order.status_pesanan} />
        </div>
        <p className="mt-1 text-sm text-tinta-lembut">
          {order.jenis_bahan}, {order.jenis_sablon}
        </p>
      </div>

      <dl className="divide-y divide-garis border-y border-garis text-[15px]">
        <div className="flex justify-between gap-4 py-2">
          <dt className="text-tinta-lembut">Model</dt>
          <dd className="font-semibold">{LABEL_LENGAN[desain.lengan]}</dd>
        </div>
        <div className="flex justify-between gap-4 py-2">
          <dt className="text-tinta-lembut">Warna</dt>
          <dd className="flex items-center gap-2 font-semibold">
            <span
              className="h-5 w-5 rounded-[3px] border border-garis-kuat/50"
              style={{ background: desain.gradien ? `linear-gradient(180deg, ${desain.warna}, ${desain.gradien.warna2})` : desain.warna }}
              aria-hidden="true"
            />
            <span className="angka uppercase">
              {desain.warna}
              {desain.gradien && ` → ${desain.gradien.warna2}`}
            </span>
          </dd>
        </div>
        {teks.length > 0 && (
          <div className="flex justify-between gap-4 py-2">
            <dt className="text-tinta-lembut">Teks</dt>
            <dd className="text-right font-semibold">{teks.map((t) => t.teks).join(', ')}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4 py-2">
          <dt className="text-tinta-lembut">Gambar</dt>
          <dd className="font-semibold">{desain.lapisan.filter((l) => l.jenis === 'gambar').length}</dd>
        </div>
      </dl>
      {desain.gradien && <Pesan nada="peringatan">Kaos gradien: konfirmasi harga cetak penuh ke customer.</Pesan>}

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold">
            Ukuran <span className="angka font-medium text-tinta-lembut">({order.total_kuantitas} pcs)</span>
          </h3>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={garis} onChange={(e) => onGaris(e.target.checked)} className="h-4 w-4 accent-brand-tua" />
            Garis ukur
          </label>
        </div>
        <p className="text-sm text-tinta-lembut">Pilih ukuran untuk melihat garisnya di kaos. Satuan cm.</p>
        <ul className="mt-3 space-y-2">
          {(order.detail ?? []).map((d, i) => (
            <li key={d.id}>
              <KartuUkuran d={d} lengan={lengan} terpilih={dipilih === i} onPilih={() => onPilih(i)} />
            </li>
          ))}
        </ul>
        <button type="button" onClick={() => setLihatPanduan(true)} className={kelasTombol({ varian: 'teks', className: '-ml-2 mt-1' })}>
          Lihat panduan ukuran
        </button>
        <DialogUkuran
          terbuka={lihatPanduan}
          onTutup={() => setLihatPanduan(false)}
          lengan={lengan}
          size={detailTerpilih?.tipe_ukuran === 'standard' ? detailTerpilih.ukuran : null}
        />
      </div>
    </div>
  );
}

// Lihat desain pesanan (pelanggan dan admin). Desain yang sudah dipesan terkunci, jadi tidak ada mode edit.
function Isi({ order, isAdmin }) {
  const navigate = useNavigate();
  const desain = useMemo(() => desainKeEditor(order.desain), [order.desain]);
  const [sisi, setSisi] = useState('front');
  const [resetKamera, setResetKamera] = useState(0);
  const [dipilih, setDipilih] = useState(0);
  const [garis, setGaris] = useState(true);
  const lengan = order.produk?.tipe_lengan ?? desain.lengan;
  // Garis ukur hanya di sisi depan; dari belakang garisnya akan terbalik dan menutupi desain.
  const ukur = garis && sisi === 'front' ? ukurDetail(order.detail?.[dipilih], lengan) : null;

  // Sisi berubah dari tombol (kamera ikut diputar) atau dari kamera yang diputar pengguna.
  const gantiSisi = (s) => {
    setSisi(s);
    setResetKamera((n) => n + 1);
  };

  const kembali = isAdmin ? `/admin/orders/${order.id}` : `/status/${order.id}`;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-latar">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b border-garis bg-permukaan px-3 sm:px-5">
        <button type="button" onClick={() => navigate(kembali)} className={kelasTombol({ varian: 'teks', className: 'text-tinta' })} aria-label="Kembali">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold">Desain pesanan</h1>
          <p className="angka truncate text-sm text-tinta-lembut">
            {order.kode_pesanan}
            {isAdmin && order.pelanggan?.nama && ` · ${order.pelanggan.nama}`}
          </p>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
        <aside className="flex min-h-0 flex-1 flex-col border-t border-garis bg-permukaan lg:w-[23rem] lg:flex-none lg:border-r lg:border-t-0">
          <div className="min-h-0 flex-1 overflow-y-auto">
            <RincianPesanan
              order={order}
              desain={desain}
              lengan={lengan}
              dipilih={dipilih}
              onPilih={setDipilih}
              garis={garis}
              onGaris={setGaris}
            />
          </div>
        </aside>

        <main id="konten" className="relative h-[45vh] shrink-0 lg:h-auto lg:flex-1">
          <AdeganKaos desain={desain} sisi={sisi} resetKamera={resetKamera} bisaEdit={false} ukur={ukur} terpilihId={null} onPilih={() => {}} onUbahLapisan={() => {}} onSisi={setSisi} />
          <div className="absolute inset-x-0 bottom-3 flex justify-center sm:bottom-5">
            <PilihSisi sisi={sisi} onUbah={gantiSisi} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default function AdminDesignPreview() {
  const { id } = useParams();
  const currentUser = useStore((s) => s.currentUser);
  const isAdmin = currentUser?.role === 'admin';
  const { data, memuat, galat, muatUlang } = useMuat(() => api.get(isAdmin ? `/admin/pesanan/${id}` : `/pesanan/${id}`), [id, isAdmin]);
  const order = data?.data;

  if (memuat && !order) return <KeadaanMemuat teks="Memuat desain..." className="min-h-screen" />;

  if (galat || !order?.desain) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <KeadaanGalat
          judul="Desain tidak ditemukan"
          pesan={galat || 'Pesanan ini belum punya desain 3D.'}
          onCobaLagi={galat ? muatUlang : undefined}
        />
        <div className="mt-4 text-center">
          <TautanKembali isAdmin={isAdmin} />
        </div>
      </div>
    );
  }

  return <Isi order={order} isAdmin={isAdmin} />;
}

function TautanKembali({ isAdmin }) {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(isAdmin ? '/admin/orders' : '/status')} className={kelasTombol({ varian: 'teks' })}>
      Kembali ke pesanan
    </button>
  );
}
