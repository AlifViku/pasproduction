import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Clock, Package, Shirt, Eye, Truck, MessageSquare, CreditCard, X } from 'lucide-react';
import { api, urlAset } from '../../lib/api';
import { rupiah, tanggal, labelUkuran, nomorWa, useMuat } from '../../lib/format';
import PembayaranModal from '../../components/ui/PembayaranModal';

export default function OrderStatus() {
  const navigate = useNavigate();
  const { data, memuat, galat, muatUlang } = useMuat(() => Promise.all([api.get('/pesanan'), api.get('/katalog')]));
  const [orders, katalog] = data ? [data[0].data, data[1]] : [[], null];
  const [orderBayar, setOrderBayar] = useState(null);

  const handleBatal = async (order) => {
    if (!window.confirm(`Batalkan pesanan ${order.kode_pesanan}?`)) return;
    try {
      await api.post(`/pesanan/${order.id}/batal`);
      muatUlang();
    } catch (err) {
      alert(err.message);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Menunggu Pembayaran': return <Clock className="text-yellow-500" />;
      case 'Pembayaran Diterima': return <CheckCircle className="text-emerald-500" />;
      case 'Desain Direview': return <Eye className="text-indigo-500" />;
      case 'Pemotongan Kain': return <Package className="text-orange-500" />;
      case 'Sablon/Bordir': return <Package className="text-pink-500" />;
      case 'Penjahitan': return <Package className="text-purple-500" />;
      case 'Quality Control': return <CheckCircle className="text-blue-500" />;
      case 'Siap Dikirim': return <Truck className="text-emerald-500" />;
      case 'Selesai': return <CheckCircle className="text-green-500" />;
      case 'Dibatalkan': return <X className="text-red-500" />;
      default: return <Clock className="text-gray-500" />;
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900">Riwayat Pesanan Saya</h2>
      </div>

      {galat && <p className="mb-6 text-sm text-red-600" role="alert">{galat}</p>}

      {memuat && !data ? (
        <div className="bg-white rounded-2xl p-12 text-center text-gray-500 border">Memuat pesanan...</div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center text-gray-500 border">
          Belum ada pesanan.
        </div>
      ) : (
        <div className="grid gap-6">
          {orders.map((order) => {
            const design = order.desain;
            const logo = urlAset(design?.file_logo || design?.desain_penuh_depan);
            const menungguVerifikasi = order.pembayaran.some(p => p.status_pembayaran === 'Menunggu Verifikasi');
            const ditolak = order.pembayaran.find(p => p.status_pembayaran === 'Ditolak');
            const bisaLunasi = order.total_dibayar > 0 && order.sisa_tagihan > 0 && !menungguVerifikasi && order.status_pesanan !== 'Dibatalkan';

            return (
            <div key={order.id} className="bg-white rounded-2xl shadow-sm border p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">

              <div className="flex gap-4">
                {/* Design Preview Thumbnail */}
                <div className="flex flex-col items-center gap-2 shrink-0">
                  <div
                    className="w-16 h-16 rounded-xl border flex items-center justify-center relative overflow-hidden shadow-inner"
                    style={{ backgroundColor: design?.warna_dasar || '#f3f4f6' }}
                  >
                    <Shirt className="w-10 h-10 text-white/30 absolute" />
                    {logo && (
                       <img src={logo} alt="" className="w-8 h-8 object-contain relative z-10" />
                    )}
                  </div>
                  {design && (
                    <button
                      onClick={() => navigate(`/preview/${order.id}`)}
                      className="mt-1 text-xs text-[#aa3bff] font-bold hover:underline flex items-center justify-center gap-1 w-full border border-[#aa3bff]/30 bg-[#aa3bff]/10 py-1 rounded"
                    >
                       <Eye className="w-3 h-3" /> Lihat 3D
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-mono text-sm font-semibold bg-gray-100 px-2 py-1 rounded text-gray-700">{order.kode_pesanan}</span>
                    <span className="text-sm text-gray-500">{tanggal(order.tanggal_pesanan)}</span>
                    {design?.konfigurasi?.diedit_admin && (
                      <span className="text-[10px] font-bold bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full border border-yellow-200">
                        Direvisi Admin
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{order.produk?.nama_produk}</h3>

                  <div className="flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="bg-purple-50 text-purple-700 px-2.5 py-1 rounded-lg border border-purple-100">
                      Bahan: {order.jenis_bahan}
                    </span>
                    <span className="bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg border border-indigo-100">
                      Sablon: {order.jenis_sablon}
                    </span>
                  </div>

                  {/* Rincian Ukuran & Harga */}
                  <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-xl border space-y-1.5">
                    <div className="flex justify-between items-center border-b pb-1.5 mb-1">
                      <p className="font-semibold text-gray-700">Total: {order.total_kuantitas} pcs</p>
                      <p className="font-extrabold text-[#aa3bff] text-base">{rupiah(order.total_harga)}</p>
                    </div>
                    {order.detail?.map((item) => (
                      <div key={item.id} className="flex justify-between text-xs">
                         <span>{labelUkuran(item)}</span>
                         <span className="font-bold">{item.kuantitas}x</span>
                      </div>
                    ))}
                    {order.total_dibayar > 0 && (
                      <div className="flex justify-between text-xs border-t pt-1.5 mt-1">
                        <span>Sudah dibayar {rupiah(order.total_dibayar)}</span>
                        <span className="font-bold">{order.sisa_tagihan > 0 ? `Sisa ${rupiah(order.sisa_tagihan)}` : 'Lunas'}</span>
                      </div>
                    )}
                  </div>

                  {menungguVerifikasi && (
                    <p className="text-xs font-semibold text-blue-700">Bukti transfer pelunasan sedang dicek admin.</p>
                  )}
                  {ditolak && !menungguVerifikasi && order.sisa_tagihan > 0 && (
                    <p className="text-xs font-semibold text-red-600">Bukti transfer ditolak: {ditolak.catatan_verifikasi}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-col items-end gap-3">
                <div className="flex items-center gap-3 bg-gray-50 px-4 py-2 rounded-xl border">
                  {getStatusIcon(order.status_pesanan)}
                  <span className="font-semibold text-gray-800 text-sm">{order.status_pesanan}</span>
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-end">
                  {katalog?.whatsapp_admin && (
                    <a
                      href={`https://wa.me/${nomorWa(katalog.whatsapp_admin)}?text=${encodeURIComponent(`Halo CS PAS Production, saya ingin menanyakan pesanan ${order.kode_pesanan}.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-2 rounded-xl transition-colors shadow-sm"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Tanya CS
                    </a>
                  )}

                  {order.status_pesanan === 'Menunggu Pembayaran' && order.total_dibayar === 0 && (
                    <>
                      <button
                        onClick={() => handleBatal(order)}
                        className="text-xs font-bold text-red-600 border border-red-200 hover:bg-red-50 px-3 py-2 rounded-xl transition-colors"
                      >
                        Batalkan
                      </button>
                      <button
                        onClick={() => setOrderBayar(order)}
                        className="flex items-center gap-2 bg-[#aa3bff] text-white px-4 py-2 rounded-xl hover:bg-[#9228e6] transition-colors font-bold text-xs shadow-md shadow-purple-500/20"
                      >
                        <CreditCard className="w-4 h-4" /> Bayar Sekarang
                      </button>
                    </>
                  )}

                  {bisaLunasi && (
                    <button
                      onClick={() => setOrderBayar(order)}
                      className="flex items-center gap-2 bg-[#aa3bff] text-white px-4 py-2 rounded-xl hover:bg-[#9228e6] transition-colors font-bold text-xs shadow-md shadow-purple-500/20"
                    >
                      <CreditCard className="w-4 h-4" /> Lunasi Sisa
                    </button>
                  )}
                </div>
              </div>
            </div>
          )})}
        </div>
      )}

      {orderBayar && (
        <PembayaranModal
          isOpen
          order={orderBayar}
          onClose={() => setOrderBayar(null)}
          onSelesai={muatUlang}
        />
      )}
    </div>
  );
}
