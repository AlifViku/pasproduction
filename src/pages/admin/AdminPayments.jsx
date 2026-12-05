import { useState } from 'react';
import WhatsappCustomerModal from '../../components/ui/WhatsappCustomerModal';
import { api } from '../../lib/api';
import { rupiah, tanggal, useMuat } from '../../lib/format';
import { Tombol, LabelStatus, KeadaanMemuat, KeadaanGalat, KeadaanKosong } from '../../components/dasar';
import { JudulHalaman, Tabel, BarisKeadaan, sel } from '../../components/admin/Tabel';

// Pesanan yang masih punya tagihan. Pembayaran sendiri hanya lewat gateway, admin cukup mengingatkan.
export default function AdminPayments() {
  const { data, memuat, galat, muatUlang } = useMuat(() => api.get('/admin/pesanan', { per_halaman: 500 }));
  const [hasil, setHasil] = useState({});
  const [mengirim, setMengirim] = useState(null);
  const [pesananWa, setPesananWa] = useState(null);

  const tagihan = (data?.data || []).filter((o) => o.status_pesanan !== 'Dibatalkan' && o.sisa_tagihan > 0);
  const sudahDp = tagihan.filter((o) => o.total_dibayar > 0);
  const belumBayar = tagihan.filter((o) => o.total_dibayar <= 0);

  const ingatkan = async (o) => {
    setMengirim(o.id);
    try {
      const res = await api.post(`/admin/pesanan/${o.id}/pengingat-pelunasan`);
      setHasil((h) => ({ ...h, [o.id]: { berhasil: res.terkirim, teks: res.message } }));
    } catch (err) {
      setHasil((h) => ({ ...h, [o.id]: { berhasil: false, teks: err.message } }));
    } finally {
      setMengirim(null);
    }
  };

  const baris = (o, aksi) => (
    <tr key={o.id}>
      <td className={sel}>
        <p className="angka whitespace-nowrap font-semibold">{o.kode_pesanan}</p>
        <p className="whitespace-nowrap text-sm text-tinta-lembut">{tanggal(o.tanggal_pesanan)}</p>
      </td>
      <td className={`${sel} min-w-36`}>{o.pelanggan?.nama}</td>
      <td className={sel}>
        <LabelStatus status={o.status_pesanan} />
      </td>
      <td className={`${sel} whitespace-nowrap text-right`}>
        <p className="angka font-semibold">{rupiah(o.sisa_tagihan)}</p>
        <p className="angka text-sm text-tinta-lembut">dari {rupiah(o.total_harga)}</p>
      </td>
      <td className={`${sel} min-w-48 text-right`}>{aksi}</td>
    </tr>
  );

  const kepala = ['Pesanan', 'Pelanggan', 'Status', { teks: 'Tagihan', kanan: true }, ''];

  if (memuat && !data) return <><JudulHalaman judul="Tagihan" /><KeadaanMemuat /></>;
  if (galat) return <><JudulHalaman judul="Tagihan" /><KeadaanGalat pesan={galat} onCobaLagi={muatUlang} /></>;

  return (
    <>
      <JudulHalaman judul="Tagihan" keterangan="Pelanggan membayar lewat payment gateway. Di sini kamu tinggal mengingatkan." />

      {tagihan.length === 0 ? (
        <KeadaanKosong judul="Semua pesanan sudah lunas" />
      ) : (
        <div className="space-y-10">
          <section aria-labelledby="judul-sisa">
            <h2 id="judul-sisa" className="mb-3 text-lg font-bold">
              Sisa pelunasan <span className="angka font-medium text-tinta-lembut">({sudahDp.length})</span>
            </h2>
            <Tabel kepala={kepala}>
              {sudahDp.length === 0 ? (
                <BarisKeadaan kolom={5}>
                  <p className="text-center text-sm text-tinta-lembut">Tidak ada.</p>
                </BarisKeadaan>
              ) : (
                sudahDp.map((o) =>
                  baris(
                    o,
                    hasil[o.id] ? (
                      <p role="status" className={`text-sm font-medium ${hasil[o.id].berhasil ? 'text-sukses' : 'text-bahaya'}`}>
                        {hasil[o.id].teks}
                      </p>
                    ) : (
                      <Tombol varian="kedua" memuat={mengirim === o.id} teksMemuat="Mengirim..." onClick={() => ingatkan(o)}>
                        Kirim pengingat
                      </Tombol>
                    ),
                  ),
                )
              )}
            </Tabel>
          </section>

          <section aria-labelledby="judul-belum">
            <h2 id="judul-belum" className="mb-3 text-lg font-bold">
              Belum bayar sama sekali <span className="angka font-medium text-tinta-lembut">({belumBayar.length})</span>
            </h2>
            <Tabel kepala={kepala}>
              {belumBayar.length === 0 ? (
                <BarisKeadaan kolom={5}>
                  <p className="text-center text-sm text-tinta-lembut">Tidak ada.</p>
                </BarisKeadaan>
              ) : (
                belumBayar.map((o) =>
                  baris(
                    o,
                    <Tombol varian="kedua" onClick={() => setPesananWa(o)}>
                      Kirim WhatsApp
                    </Tombol>,
                  ),
                )
              )}
            </Tabel>
          </section>
        </div>
      )}

      <WhatsappCustomerModal terbuka={!!pesananWa} onTutup={() => setPesananWa(null)} order={pesananWa} />
    </>
  );
}
