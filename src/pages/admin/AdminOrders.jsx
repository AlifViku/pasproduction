import { useState } from 'react';
import { Eye, Box, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import WhatsappCustomerModal from '../../components/ui/WhatsappCustomerModal';
import { api, bukaBuktiTransfer } from '../../lib/api';
import { rupiah, tanggal, labelUkuran, useMuat } from '../../lib/format';

export default function AdminOrders() {
  const { data, setData, galat } = useMuat(() => Promise.all([api.get('/admin/pesanan', { per_halaman: 500 }), api.get('/katalog')]));
  const orders = data?.[0].data || [];
  const statusOptions = data?.[1].status_pesanan || [];
  const navigate = useNavigate();
  const [selectedWaOrder, setSelectedWaOrder] = useState(null);

  // Notifikasi WhatsApp ke pelanggan dikirim backend setelah status tersimpan.
  const handleStatus = async (order, status) => {
    try {
      const res = await api.put(`/admin/pesanan/${order.id}/status`, { status });
      setData([{ ...data[0], data: orders.map(o => (o.id === order.id ? res.data : o)) }, data[1]]);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Data Pemesanan</h2>
        <p className="mt-2 text-gray-500 font-medium">Daftar riwayat seluruh pesanan dari customer.</p>
        {galat && <p className="mt-2 text-sm text-red-600" role="alert">{galat}</p>}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-5 font-extrabold tracking-wider">ID Pesanan</th>
                <th className="px-8 py-5 font-extrabold tracking-wider">Customer</th>
                <th className="px-8 py-5 font-extrabold tracking-wider">Detail</th>
                <th className="px-8 py-5 font-extrabold tracking-wider text-center">Status</th>
                <th className="px-8 py-5 font-extrabold tracking-wider text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(order => {
                const bukti = order.pembayaran?.find(p => p.ada_bukti_transfer);
                return (

                <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-6 align-top">
                    <div className="font-mono font-bold text-gray-900">{order.kode_pesanan}</div>
                    <div className="text-xs font-semibold text-gray-500 mt-1">
                      {tanggal(order.tanggal_pesanan, { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </td>
                  <td className="px-8 py-6 align-top">
                    <div className="font-bold text-gray-900">{order.pelanggan?.nama}</div>
                    <div className="text-sm font-black text-[#aa3bff] mt-1">{rupiah(order.total_harga)}</div>
                    <div className="text-xs font-semibold text-gray-500 mt-1">
                      {order.sisa_tagihan > 0 && order.total_dibayar > 0 ? `Sisa ${rupiah(order.sisa_tagihan)}` : order.total_dibayar > 0 ? 'Lunas' : 'Belum bayar'}
                    </div>
                  </td>
                  <td className="px-8 py-6 align-top text-gray-600">
                    <div className="font-medium">
                      Model: <span className="text-gray-900">{order.produk?.nama_produk}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5 mb-3">
                      ID Desain: <span className="font-mono">{order.desain_id ? `#${order.desain_id}` : '-'}</span>
                    </div>
                    
                    {/* Spesifikasi Bahan & Sablon */}
                    <div className="flex flex-wrap gap-1.5 mb-2.5">
                      <span className="text-[11px] font-bold bg-purple-50 text-purple-700 px-2 py-0.5 rounded-md border border-purple-100">
                        Bahan: {order.jenis_bahan}
                      </span>
                      <span className="text-[11px] font-bold bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md border border-indigo-100">
                        Sablon: {order.jenis_sablon}
                      </span>
                    </div>



                    <div className="space-y-1.5 bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <div className="font-bold text-xs text-gray-900 border-b border-gray-200 pb-1 mb-2">Detail Ukuran ({order.total_kuantitas} pcs):</div>
                      {order.detail?.map((item) => (
                        <div key={item.id} className="text-xs flex justify-between items-center gap-4">
                           <span className="font-medium text-gray-600 truncate">{labelUkuran(item)}</span>
                           <span className="font-bold text-gray-900 bg-white px-2 py-0.5 rounded shadow-sm border border-gray-100">{item.kuantitas}x</span>
                        </div>
                      ))}
                    </div>

                    {order.catatan && <div className="italic text-xs mt-3 text-orange-600 bg-orange-50 p-2 rounded-lg border border-orange-100">Catatan: {order.catatan}</div>}
                  </td>
                  <td className="px-8 py-6 align-top text-center">
                    <select
                      value={order.status_pesanan}
                      onChange={(e) => handleStatus(order, e.target.value)}
                      aria-label={`Status pesanan ${order.kode_pesanan}`}
                      className={`inline-flex px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm outline-none cursor-pointer appearance-none text-center ${
                        order.status_pesanan === 'Selesai' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                        order.status_pesanan === 'Dibatalkan' ? 'bg-red-100 text-red-700 border border-red-200' :
                        order.status_pesanan === 'Menunggu Pembayaran' ? 'bg-gray-100 text-gray-700 border border-gray-200' :
                        'bg-blue-100 text-blue-700 border border-blue-200' // active production states
                      }`}
                    >
                      {statusOptions.map(opt => (
                        <option key={opt} value={opt} className="bg-white text-gray-900">{opt}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-8 py-6 align-top text-center space-y-2">
                    <button 
                      onClick={() => setSelectedWaOrder(order)}
                      className="w-full justify-center inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-2 rounded-lg cursor-pointer transition-colors"
                      title="Kirim pesan WhatsApp langsung via Fonnte Gateway"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Kirim WhatsApp
                    </button>

                    {order.desain_id && <button 
                      onClick={() => navigate(`/admin/orders/preview/${order.id}`)}
                      className="w-full justify-center inline-flex items-center gap-1.5 text-xs font-bold text-white bg-gray-900 px-3 py-2 rounded-lg cursor-pointer hover:bg-gray-800 transition-colors"
                    >
                      <Box className="w-3.5 h-3.5" /> Lihat Desain 3D
                    </button>}
                    
                    {bukti && (
                      <button onClick={() => bukaBuktiTransfer(bukti.id)} className="w-full justify-center inline-flex items-center gap-1.5 text-xs font-bold text-[#aa3bff] bg-[#aa3bff]/10 px-3 py-2 rounded-lg cursor-pointer hover:bg-[#aa3bff]/20 transition-colors">
                        <Eye className="w-3.5 h-3.5" /> Bukti Transfer
                      </button>
                    )}
                  </td>
                </tr>
              );
              })}
              {data && orders.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-8 py-16 text-center">
                    <div className="text-gray-500 font-medium">Belum ada pesanan yang masuk.</div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* WhatsApp Message Modal */}
      <WhatsappCustomerModal 
        isOpen={!!selectedWaOrder} 
        onClose={() => setSelectedWaOrder(null)} 
        order={selectedWaOrder} 
      />
    </div>
  );
}
