import { useCallback, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { api } from '../../lib/api';
import { useMuat, labelUkuran } from '../../lib/format';
import { desainKeEditor, editorKeFormData, sisiLapisan } from '../../lib/desain';
import AdeganKaos from '../../components/kaos3d/AdeganKaos';
import PanelEditor, { tabUntuk } from '../../components/kaos3d/PanelEditor';
import { Tombol, Pesan, Dialog, LabelStatus, KeadaanMemuat, KeadaanGalat, kelasTombol } from '../../components/dasar';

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

function RincianPesanan({ order, desain }) {
  const teks = desain.lapisan.filter((l) => l.jenis === 'teks');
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
        <h3 className="font-bold">Ukuran ({order.total_kuantitas} pcs)</h3>
        <ul className="mt-2 divide-y divide-garis border-y border-garis text-[15px]">
          {(order.detail ?? []).map((d) => (
            <li key={d.id} className="flex justify-between gap-4 py-2">
              <span>{labelUkuran(d)}</span>
              <span className="angka font-semibold">{d.kuantitas} pcs</span>
            </li>
          ))}
        </ul>
        {(order.detail ?? []).some((d) => d.tipe_ukuran === 'custom') && (
          <p className="mt-2 text-sm text-tinta-lembut">PB panjang badan, LD lebar dada, PL panjang lengan, LB lebar bahu (cm).</p>
        )}
      </div>
    </div>
  );
}

function Isi({ order, setOrder, isAdmin }) {
  const navigate = useNavigate();
  const tersimpan = useMemo(() => desainKeEditor(order.desain), [order.desain]);
  const [desain, setDesain] = useState(tersimpan);
  const [mengedit, setMengedit] = useState(false);
  const [terpilihId, setTerpilihId] = useState(null);
  const [sisi, setSisi] = useState('front');
  const [resetKamera, setResetKamera] = useState(0);
  const [tab, setTab] = useState('warna');
  const [menyimpan, setMenyimpan] = useState(false);
  const [pesan, setPesan] = useState(null);
  const [konfirmasiBatal, setKonfirmasiBatal] = useState(false);

  const ubah = useCallback((patch) => setDesain((d) => ({ ...d, ...patch })), []);
  const ubahLapisan = useCallback(
    (id, patch) => setDesain((d) => ({ ...d, lapisan: d.lapisan.map((l) => (l.id === id ? { ...l, ...patch } : l)) })),
    [],
  );
  const pilih = useCallback(
    (id) => {
      setTerpilihId(id);
      const l = desain.lapisan.find((x) => x.id === id);
      if (l) setTab(tabUntuk(l));
    },
    [desain.lapisan],
  );
  // Sisi berubah dari tombol (kamera ikut diputar) atau dari kamera yang diputar pengguna.
  const aturSisi = (s) => {
    setSisi(s);
    const l = desain.lapisan.find((x) => x.id === terpilihId);
    if (l && sisiLapisan(l) !== s) setTerpilihId(null);
  };
  const gantiSisi = (s) => {
    aturSisi(s);
    setResetKamera((n) => n + 1);
  };

  const batalEdit = () => {
    setDesain(tersimpan);
    setMengedit(false);
    setTerpilihId(null);
    setKonfirmasiBatal(false);
  };

  const simpan = async () => {
    setMenyimpan(true);
    setPesan(null);
    try {
      const res = await api.post(`/admin/desain/${order.desain.id}`, await editorKeFormData(desain, tersimpan));
      setOrder({ ...order, desain: res.data });
      setDesain(desainKeEditor(res.data));
      setMengedit(false);
      setTerpilihId(null);
      setPesan({ nada: 'sukses', teks: 'Desain tersimpan.' });
    } catch (err) {
      setPesan({ nada: 'bahaya', teks: `Desain gagal disimpan: ${err.message}` });
    } finally {
      setMenyimpan(false);
    }
  };

  const kembali = isAdmin ? `/admin/orders/${order.id}` : `/status/${order.id}`;

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-latar">
      <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-garis bg-permukaan px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-1 sm:gap-3">
          <button
            type="button"
            onClick={() => (mengedit ? setKonfirmasiBatal(true) : navigate(kembali))}
            className={kelasTombol({ varian: 'teks', className: 'text-tinta' })}
            aria-label={mengedit ? 'Batal edit' : 'Kembali'}
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold">{mengedit ? 'Edit desain' : 'Desain pesanan'}</h1>
            <p className="angka truncate text-sm text-tinta-lembut">
              {order.kode_pesanan}
              {isAdmin && order.pelanggan?.nama && ` · ${order.pelanggan.nama}`}
              {desain.diedit_admin && !mengedit && ' · direvisi admin'}
            </p>
          </div>
        </div>
        {isAdmin &&
          (mengedit ? (
            <div className="flex gap-2">
              <Tombol varian="kedua" onClick={() => setKonfirmasiBatal(true)} disabled={menyimpan}>
                Batal
              </Tombol>
              <Tombol onClick={simpan} memuat={menyimpan} teksMemuat="Menyimpan...">
                Simpan
              </Tombol>
            </div>
          ) : (
            <Tombol varian="kedua" onClick={() => setMengedit(true)}>
              Edit desain
            </Tombol>
          ))}
      </header>

      <div className="flex min-h-0 flex-1 flex-col-reverse lg:flex-row">
        <aside className="flex min-h-0 flex-1 flex-col border-t border-garis bg-permukaan lg:w-[23rem] lg:flex-none lg:border-r lg:border-t-0">
          {mengedit ? (
            <PanelEditor
              desain={desain}
              ubah={ubah}
              terpilihId={terpilihId}
              onPilih={pilih}
              sisi={sisi}
              setSisi={gantiSisi}
              tab={tab}
              setTab={setTab}
              denganAi={false}
            />
          ) : (
            <div className="min-h-0 flex-1 overflow-y-auto">
              <RincianPesanan order={order} desain={desain} />
            </div>
          )}
        </aside>

        <main id="konten" className="relative h-[45vh] shrink-0 lg:h-auto lg:flex-1">
          <AdeganKaos
            desain={desain}
            sisi={sisi}
            resetKamera={resetKamera}
            bisaEdit={mengedit}
            terpilihId={terpilihId}
            onPilih={pilih}
            onUbahLapisan={ubahLapisan}
            onSisi={aturSisi}
          />
          {pesan && (
            <div className="absolute inset-x-3 top-3 sm:left-auto sm:right-4 sm:max-w-sm">
              <Pesan nada={pesan.nada}>{pesan.teks}</Pesan>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-3 flex justify-center sm:bottom-5">
            <PilihSisi sisi={sisi} onUbah={gantiSisi} />
          </div>
        </main>
      </div>

      <Dialog
        terbuka={konfirmasiBatal}
        onTutup={() => setKonfirmasiBatal(false)}
        judul="Batalkan perubahan?"
        keterangan="Desain kembali ke versi tersimpan."
        aksi={
          <>
            <Tombol varian="kedua" onClick={() => setKonfirmasiBatal(false)}>
              Lanjut edit
            </Tombol>
            <Tombol varian="bahaya" onClick={batalEdit}>
              Batalkan perubahan
            </Tombol>
          </>
        }
      />
    </div>
  );
}

export default function AdminDesignPreview() {
  const { id } = useParams();
  const currentUser = useStore((s) => s.currentUser);
  const isAdmin = currentUser?.role === 'admin';
  const { data, setData, memuat, galat, muatUlang } = useMuat(() => api.get(isAdmin ? `/admin/pesanan/${id}` : `/pesanan/${id}`), [id, isAdmin]);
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

  return <Isi order={order} setOrder={(o) => setData({ ...data, data: o })} isAdmin={isAdmin} />;
}

function TautanKembali({ isAdmin }) {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(isAdmin ? '/admin/orders' : '/status')} className={kelasTombol({ varian: 'teks' })}>
      Kembali ke pesanan
    </button>
  );
}
