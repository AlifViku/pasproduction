import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import WhatsappCustomerModal from '../../components/ui/WhatsappCustomerModal';
import { api } from '../../lib/api';
import { rupiah, tanggal, labelUkuran, labelSkema, useMuat } from '../../lib/format';
import { Tombol, Isian, Pilihan, Pesan, LabelStatus, KeadaanMemuat, KeadaanGalat, kelasTombol } from '../../components/dasar';
import { GambarDesain } from '../customer/OrderStatus';

function Baris({ label, children, tebal = false }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 py-2">
      <dt className={tebal ? 'font-semibold' : 'text-tinta-lembut'}>{label}</dt>
      <dd className={`angka ${tebal ? 'font-extrabold' : 'font-semibold'}`}>{children}</dd>
    </div>
  );
}

const KURIR = ['JNE', 'J&T Express', 'SiCepat', 'AnterAja', 'Ninja Xpress', 'Pos Indonesia', 'TIKI', 'Lion Parcel', 'GoSend', 'GrabExpress'];

// Kurir + nomor resi. Pelanggan dapat WhatsApp berisi resi setiap kali resi baru disimpan.
function FormPengiriman({ o, onTersimpan }) {
  const kurirAwal = o.kurir ?? '';
  const [kurir, setKurir] = useState(kurirAwal && !KURIR.includes(kurirAwal) ? 'lainnya' : kurirAwal || KURIR[0]);
  const [kurirLain, setKurirLain] = useState(kurirAwal && !KURIR.includes(kurirAwal) ? kurirAwal : '');
  const [resi, setResi] = useState(o.nomor_resi ?? '');
  const [menyimpan, setMenyimpan] = useState(false);
  const [hasil, setHasil] = useState(null);

  if (o.total_dibayar <= 0 || o.status_pesanan === 'Dibatalkan') {
    return <p className="text-[15px] text-tinta-lembut">Resi bisa diisi setelah pesanan dibayar.</p>;
  }

  const simpan = async (e) => {
    e.preventDefault();
    setMenyimpan(true);
    setHasil(null);
    try {
      const res = await api.put(`/admin/pesanan/${o.id}/pengiriman`, {
        kurir: kurir === 'lainnya' ? kurirLain.trim() : kurir,
        nomor_resi: resi.trim(),
      });
      onTersimpan(res.data);
      setHasil({ nada: 'sukses', teks: 'Resi tersimpan dan dikirim ke WhatsApp pelanggan.' });
    } catch (err) {
      setHasil({ nada: 'bahaya', teks: err.message });
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <form onSubmit={simpan}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Pilihan label="Kurir" wajib value={kurir} onChange={(e) => setKurir(e.target.value)}>
          {KURIR.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
          <option value="lainnya">Lainnya</option>
        </Pilihan>
        {kurir === 'lainnya' && <Isian label="Nama kurir" wajib value={kurirLain} onChange={(e) => setKurirLain(e.target.value)} />}
        <Isian label="Nomor resi" wajib value={resi} onChange={(e) => setResi(e.target.value)} className={kurir === 'lainnya' ? 'sm:col-span-2' : ''} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Tombol type="submit" varian="kedua" memuat={menyimpan} teksMemuat="Menyimpan...">
          {o.nomor_resi ? 'Perbarui resi' : 'Simpan resi'}
        </Tombol>
        {o.dikirim_pada && <span className="text-sm text-tinta-lembut">Dikirim {tanggal(o.dikirim_pada)}</span>}
      </div>
      {hasil && <Pesan nada={hasil.nada} className="mt-3">{hasil.teks}</Pesan>}
    </form>
  );
}

function Bagian({ judul, children }) {
  return (
    <section className="border-t border-garis py-6">
      <h2 className="mb-3 text-lg font-bold">{judul}</h2>
      {children}
    </section>
  );
}

export default function AdminDetailPesanan() {
  const { id } = useParams();
  const { data, setData, memuat, galat, muatUlang } = useMuat(
    () => Promise.all([api.get(`/admin/pesanan/${id}`), api.get('/katalog')]),
    [id],
  );
  const [status, setStatus] = useState(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const [hasil, setHasil] = useState(null);
  const [wa, setWa] = useState(false);

  const kembali = (
    <Link to="/admin/orders" className={kelasTombol({ varian: 'teks', className: '-ml-2' })}>
      Kembali ke pesanan
    </Link>
  );

  if (memuat && !data) return <KeadaanMemuat teks="Memuat pesanan..." />;
  if (galat) return <>{kembali}<KeadaanGalat className="mt-4" pesan={galat} onCobaLagi={muatUlang} /></>;

  const [{ data: o }, katalog] = data;
  const pilihan = status ?? o.status_pesanan;

  // Backend mengirim WhatsApp ke pelanggan setelah status tersimpan.
  const simpanStatus = async (e) => {
    e.preventDefault();
    setMenyimpan(true);
    setHasil(null);
    try {
      const res = await api.put(`/admin/pesanan/${o.id}/status`, { status: pilihan });
      setData([{ data: { ...o, ...res.data } }, katalog]);
      setStatus(null);
      setHasil({ nada: 'sukses', teks: 'Status tersimpan.' });
    } catch (err) {
      setHasil({ nada: 'bahaya', teks: err.message });
    } finally {
      setMenyimpan(false);
    }
  };

  return (
    <div className="max-w-3xl">
      {kembali}

      <div className="mt-4 flex flex-wrap items-start gap-4">
        <GambarDesain desain={o.desain} besar />
        <div className="min-w-0">
          <h1 className="angka text-2xl font-extrabold sm:text-3xl">{o.kode_pesanan}</h1>
          <p className="mt-1 text-tinta-lembut">
            {o.pelanggan?.nama} · {tanggal(o.tanggal_pesanan)}
          </p>
          <LabelStatus status={o.status_pesanan} className="mt-2" />
        </div>
      </div>

      <form onSubmit={simpanStatus} className="mt-8 flex flex-wrap items-end gap-3">
        <Pilihan label="Ubah status" value={pilihan} onChange={(e) => setStatus(e.target.value)} className="w-64">
          {katalog.status_pesanan.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Pilihan>
        <Tombol type="submit" memuat={menyimpan} teksMemuat="Menyimpan..." disabled={pilihan === o.status_pesanan}>
          Simpan status
        </Tombol>
      </form>
      {hasil && <Pesan nada={hasil.nada} className="mt-3">{hasil.teks}</Pesan>}

      <div className="mt-6">
        <Bagian judul="Pesanan">
          <dl className="divide-y divide-garis text-[15px]">
            <Baris label="Produk">{o.produk?.nama_produk}</Baris>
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
          {o.catatan && (
            <Pesan className="mt-3" judul="Catatan pelanggan">
              {o.catatan}
            </Pesan>
          )}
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
            <p className="text-[15px] text-tinta-lembut">Belum bayar.</p>
          )}
        </Bagian>

        <Bagian judul="Kontak">
          <dl className="divide-y divide-garis text-[15px]">
            <Baris label="WhatsApp">{o.nomor_whatsapp || o.pelanggan?.nomor_telepon || 'Tidak ada'}</Baris>
            <Baris label="Email">{o.pelanggan?.email}</Baris>
          </dl>
          <div className="mt-3 text-[15px]">
            <p className="text-tinta-lembut">Alamat pengiriman</p>
            <p className="mt-0.5 whitespace-pre-line font-semibold">{o.pelanggan?.alamat || 'Belum diisi pelanggan'}</p>
          </div>
        </Bagian>

        <Bagian judul="Pengiriman">
          <FormPengiriman key={o.id} o={o} onTersimpan={(baru) => setData([{ data: { ...o, ...baru } }, katalog])} />
        </Bagian>

        <div className="flex flex-wrap gap-2 border-t border-garis pt-6">
          {o.desain_id && (
            <Link to={`/admin/orders/preview/${o.id}`} className={kelasTombol({ varian: 'kedua' })}>
              Lihat desain 3D
            </Link>
          )}
          <Tombol varian="kedua" onClick={() => setWa(true)}>
            Kirim WhatsApp
          </Tombol>
        </div>
      </div>

      <WhatsappCustomerModal terbuka={wa} onTutup={() => setWa(false)} order={o} />
    </div>
  );
}
