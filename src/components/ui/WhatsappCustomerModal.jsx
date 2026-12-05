import { useState } from 'react';
import { api } from '../../lib/api';
import { rupiah, nomorWa } from '../../lib/format';
import { Dialog, Isian, IsianPanjang, Tombol, Pesan, kelasTombol } from '../dasar';

function templat(order) {
  const nama = order.pelanggan?.nama || 'Kak';
  const kode = order.kode_pesanan;
  const daftar = [
    { judul: 'Konfirmasi desain', teks: `Halo Kak ${nama},\n\nKami mau konfirmasi desain dan bahan untuk pesanan ${kode}. Ada yang perlu diubah?` },
    {
      judul: 'Dalam pengiriman',
      teks: `Halo Kak ${nama},\n\nPesanan ${kode} sedang dalam pengiriman${order.nomor_resi ? ` lewat ${order.kurir}, nomor resi ${order.nomor_resi}` : ''}.`,
    },
  ];
  if (order.total_dibayar > 0 && order.sisa_tagihan > 0) {
    daftar.push({
      judul: 'Ingatkan pelunasan',
      teks: `Halo Kak ${nama},\n\nSisa tagihan pesanan ${kode} ${rupiah(order.sisa_tagihan)}. Bisa dilunasi lewat menu Riwayat pesanan.`,
    });
  }
  return daftar;
}

function IsiPesan({ order, onTutup }) {
  const pilihan = templat(order);
  const [nomor, setNomor] = useState(order.nomor_whatsapp || order.pelanggan?.nomor_telepon || '');
  const [pesan, setPesan] = useState(pilihan[0].teks);
  const [mengirim, setMengirim] = useState(false);
  const [hasil, setHasil] = useState(null);

  // Lewat backend supaya token Fonnte tidak pernah ada di browser; tercatat di log notifikasi pesanan.
  const kirim = async (e) => {
    e.preventDefault();
    setMengirim(true);
    setHasil(null);
    try {
      const res = await api.post('/admin/whatsapp/kirim', { nomor: nomor.trim(), pesan: pesan.trim(), pesanan_id: order.id });
      setHasil({ nada: 'sukses', teks: res.message });
    } catch (err) {
      setHasil({ nada: 'bahaya', teks: err.message });
    } finally {
      setMengirim(false);
    }
  };

  return (
    <form onSubmit={kirim} className="space-y-4">
      <Isian label="Nomor WhatsApp" wajib inputMode="tel" value={nomor} onChange={(e) => setNomor(e.target.value)} />

      <fieldset>
        <legend className="mb-1.5 text-sm font-semibold">Templat</legend>
        <div className="flex flex-wrap gap-2">
          {pilihan.map((t) => (
            <button
              key={t.judul}
              type="button"
              aria-pressed={pesan === t.teks}
              onClick={() => setPesan(t.teks)}
              className={`min-h-11 rounded-tombol border px-3 text-sm ${
                pesan === t.teks ? 'border-brand-tua bg-brand-muda font-semibold text-brand-tua' : 'border-garis-kuat hover:border-tinta'
              }`}
            >
              {t.judul}
            </button>
          ))}
        </div>
      </fieldset>

      <IsianPanjang label="Pesan" wajib rows={6} value={pesan} onChange={(e) => setPesan(e.target.value)} />

      {hasil && <Pesan nada={hasil.nada}>{hasil.teks}</Pesan>}

      <div className="flex flex-wrap justify-end gap-2 border-t border-garis pt-4">
        <a
          href={`https://wa.me/${nomorWa(nomor)}?text=${encodeURIComponent(pesan)}`}
          target="_blank"
          rel="noreferrer"
          className={kelasTombol({ varian: 'teks' })}
        >
          Buka di WhatsApp Web
        </a>
        {hasil?.nada === 'sukses' ? (
          <Tombol onClick={onTutup}>Selesai</Tombol>
        ) : (
          <Tombol type="submit" memuat={mengirim} teksMemuat="Mengirim...">
            Kirim lewat Fonnte
          </Tombol>
        )}
      </div>
    </form>
  );
}

export default function WhatsappCustomerModal({ terbuka, onTutup, order }) {
  return (
    <Dialog
      terbuka={terbuka && !!order}
      onTutup={onTutup}
      judul="Kirim WhatsApp"
      keterangan={order ? `${order.kode_pesanan} · ${order.pelanggan?.nama ?? ''}` : undefined}
    >
      {/* key: isi direset setiap ganti pesanan. */}
      {order && <IsiPesan key={order.id} order={order} onTutup={onTutup} />}
    </Dialog>
  );
}
