import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check } from 'lucide-react';
import { api } from '../../lib/api';
import { rupiah, tanggal, labelUkuran, labelSkema, nomorWa, useMuat } from '../../lib/format';
import PembayaranModal from '../../components/ui/PembayaranModal';
import { Tombol, LabelStatus, Pesan, Dialog, KeadaanMemuat, KeadaanGalat, alurProduksi, kelasTombol } from '../../components/dasar';
import { GambarDesain, perluBayar, bisaLunasi } from './OrderStatus';

function Bagian({ judul, children }) {
  return (
    <section className="border-t border-garis py-6">
      <h2 className="mb-3 text-lg font-bold">{judul}</h2>
      {children}
    </section>
  );
}

function Baris({ label, children, tebal = false }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 py-2">
      <dt className={tebal ? 'font-semibold' : 'text-tinta-lembut'}>{label}</dt>
      <dd className={`angka ${tebal ? 'font-extrabold' : 'font-semibold'}`}>{children}</dd>
    </div>
  );
}

// Stepper tahap produksi, gayanya sama dengan stepper form pesanan.
// Status sekarang adalah tahap terakhir yang sudah tercapai, jadi ikut dicentang dan namanya ditebalkan.
// HP: menurun dengan garis tegak. Desktop: mendatar dengan garis datar.
function Tahapan({ alur, status }) {
  const posisi = alur.indexOf(status);
  return (
    <ol className="flex flex-col md:flex-row md:items-start">
      {alur.map((s, i) => {
        const tercapai = i <= posisi;
        const sekarang = i === posisi;
        return (
          <li
            key={s}
            aria-current={sekarang ? 'step' : undefined}
            className="relative flex items-center gap-3 pb-5 last:pb-0 md:min-w-0 md:flex-1 md:flex-col md:gap-2 md:px-1 md:pb-0 md:text-center"
          >
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`absolute left-4 top-[-2.25rem] h-[3.25rem] w-0.5 -translate-x-1/2 md:left-[calc(-50%+1rem)] md:right-[calc(50%+1rem)] md:top-4 md:h-0.5 md:w-auto md:translate-x-0 md:-translate-y-1/2 ${
                  tercapai ? 'bg-brand-tua' : 'bg-garis'
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-bold ${
                tercapai ? 'border-brand-tua bg-brand-tua text-white' : 'border-garis-kuat bg-latar text-tinta-lembut'
              }`}
              aria-hidden="true"
            >
              {tercapai ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
            </span>
            <span className={`text-sm leading-snug md:text-[13px] ${sekarang ? 'font-bold text-tinta' : tercapai ? 'font-semibold text-tinta' : 'text-tinta-lembut'}`}>
              {s}
              {tercapai && !sekarang && <span className="sr-only"> (selesai)</span>}
              {sekarang && <span className="sr-only"> (tahap sekarang)</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function DetailPesanan() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, memuat, galat, muatUlang } = useMuat(() => Promise.all([api.get(`/pesanan/${id}`), api.get('/katalog')]), [id]);
  const [bayar, setBayar] = useState(false);
  const [batal, setBatal] = useState(false);
  const [membatalkan, setMembatalkan] = useState(false);
  const [galatBatal, setGalatBatal] = useState('');

  const kembali = (
    <Link to="/status" className={kelasTombol({ varian: 'teks', className: '-ml-2' })}>
      Kembali ke pesanan saya
    </Link>
  );

  if (memuat && !data) return <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8"><KeadaanMemuat teks="Memuat pesanan..." /></div>;
  if (galat) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8">
        {kembali}
        <KeadaanGalat className="mt-4" pesan={galat} onCobaLagi={muatUlang} />
      </div>
    );
  }

  const [{ data: o }, katalog] = data;
  const alur = alurProduksi(katalog.status_pesanan);
  const waAdmin = katalog.whatsapp_admin;

  const konfirmasiBatal = async () => {
    setMembatalkan(true);
    try {
      await api.post(`/pesanan/${o.id}/batal`);
      setBatal(false);
      muatUlang();
    } catch (err) {
      setGalatBatal(err.message);
    } finally {
      setMembatalkan(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8 lg:py-14">
      {kembali}

      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 gap-4">
          <GambarDesain desain={o.desain} besar />
          <div className="min-w-0">
            <h1 className="text-2xl font-extrabold sm:text-3xl">{o.produk?.nama_produk ?? 'Kaos'}</h1>
            <p className="angka mt-1 text-tinta-lembut">
              {o.kode_pesanan} · {tanggal(o.tanggal_pesanan)}
            </p>
            <LabelStatus status={o.status_pesanan} className="mt-2" />
          </div>
        </div>
        {perluBayar(o) && <Tombol onClick={() => setBayar(true)}>Bayar sekarang</Tombol>}
        {bisaLunasi(o) && <Tombol onClick={() => setBayar(true)}>Lunasi sisa {rupiah(o.sisa_tagihan)}</Tombol>}
      </div>

      <div className="mt-8">
        {alur.includes(o.status_pesanan) && (
          <Bagian judul="Proses produksi">
            <Tahapan alur={alur} status={o.status_pesanan} />
          </Bagian>
        )}

        {o.nomor_resi && (
          <Bagian judul="Pengiriman">
            <dl className="divide-y divide-garis text-[15px]">
              <Baris label="Kurir">{o.kurir}</Baris>
              <Baris label="Nomor resi">{o.nomor_resi}</Baris>
              {o.dikirim_pada && <Baris label="Dikirim">{tanggal(o.dikirim_pada)}</Baris>}
            </dl>
          </Bagian>
        )}

        <Bagian judul="Pesanan">
          <dl className="divide-y divide-garis text-[15px]">
            <Baris label="Bahan">{o.jenis_bahan}</Baris>
            <Baris label="Sablon">{o.jenis_sablon}</Baris>
            {o.detail?.map((d) => (
              <Baris key={d.id} label={labelUkuran(d)}>
                {d.kuantitas} × {rupiah(d.subtotal / d.kuantitas)}
              </Baris>
            ))}
            <Baris label={`Total (${o.total_kuantitas} pcs)`} tebal>
              {rupiah(o.total_harga)}
            </Baris>
          </dl>
          {o.desain?.konfigurasi?.diedit_admin && <p className="mt-2 text-sm text-tinta-lembut">Desain sudah direvisi admin.</p>}
        </Bagian>

        <Bagian judul="Pembayaran">
          {o.pembayaran?.some((p) => p.status_pembayaran === 'Lunas') ? (
            <dl className="divide-y divide-garis text-[15px]">
              {o.pembayaran.filter((p) => p.status_pembayaran === 'Lunas').map((p) => (
                <Baris key={p.id} label={`${labelSkema[p.skema_pembayaran] ?? p.skema_pembayaran} · ${tanggal(p.tanggal_bayar || p.dibuat_pada)}`}>
                  {rupiah(p.nominal_bayar)}
                </Baris>
              ))}
              <Baris label="Sisa tagihan" tebal>
                {o.sisa_tagihan > 0 ? rupiah(o.sisa_tagihan) : 'Lunas'}
              </Baris>
            </dl>
          ) : (
            <p className="text-[15px] text-tinta-lembut">Belum ada pembayaran.</p>
          )}
        </Bagian>

        <Bagian judul="Kontak">
          <dl className="divide-y divide-garis text-[15px]">
            <Baris label="WhatsApp">{o.nomor_whatsapp || 'Tidak diisi'}</Baris>
          </dl>
          {o.catatan && (
            <Pesan className="mt-3" judul="Catatan">
              {o.catatan}
            </Pesan>
          )}
        </Bagian>

        <div className="flex flex-wrap gap-2 border-t border-garis pt-6">
          {o.desain && (
            <Tombol varian="kedua" onClick={() => navigate(`/preview/${o.id}`)}>
              Lihat desain 3D
            </Tombol>
          )}
          {waAdmin && (
            <a
              href={`https://wa.me/${nomorWa(waAdmin)}?text=${encodeURIComponent(`Halo CS PAS Production, saya mau tanya pesanan ${o.kode_pesanan}.`)}`}
              target="_blank"
              rel="noreferrer"
              className={kelasTombol({ varian: 'kedua' })}
            >
              Tanya CS
            </a>
          )}
          {perluBayar(o) && (
            <Tombol varian="bahaya" className="sm:ml-auto" onClick={() => setBatal(true)}>
              Batalkan pesanan
            </Tombol>
          )}
        </div>
      </div>

      <Dialog
        terbuka={batal}
        onTutup={() => { setBatal(false); setGalatBatal(''); }}
        judul={`Batalkan ${o.kode_pesanan}?`}
        keterangan="Pesanan yang dibatalkan tidak bisa dipulihkan."
        aksi={
          <>
            <Tombol varian="kedua" onClick={() => setBatal(false)}>
              Kembali
            </Tombol>
            <Tombol varian="bahaya" memuat={membatalkan} teksMemuat="Membatalkan..." onClick={konfirmasiBatal}>
              Ya, batalkan
            </Tombol>
          </>
        }
      >
        {galatBatal && <Pesan nada="bahaya">{galatBatal}</Pesan>}
      </Dialog>

      {bayar && <PembayaranModal isOpen order={o} onClose={() => setBayar(false)} onSelesai={muatUlang} />}
    </div>
  );
}
