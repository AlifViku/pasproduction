import { Package, CheckCircle, CreditCard, ArrowRight, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { rupiah, tanggal, useMuat } from '../../lib/format';

export default function AdminDashboard() {
  const { data, galat } = useMuat(() => api.get('/admin/dashboard'));
  const orders = data?.pesanan_terbaru?.data || data?.pesanan_terbaru || [];
  const angka = (v, satuan = '') => (data ? `${v}${satuan}` : '-');

  const stats = [
    { name: 'Total Pendapatan', value: data ? rupiah(data.total_pendapatan) : '-', icon: Wallet, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { name: 'Total Pesanan', value: angka(data?.total_pesanan, ' Pesanan'), icon: Package, color: 'text-[#aa3bff]', bg: 'bg-[#aa3bff]/10' },
    { name: 'Menunggu Verifikasi', value: angka(data?.menunggu_verifikasi, ' Pembayaran'), icon: CreditCard, color: 'text-orange-500', bg: 'bg-orange-50' },
    { name: 'Pesanan Selesai', value: angka(data?.jumlah_per_status?.Selesai, ' Pesanan'), icon: CheckCircle, color: 'text-blue-500', bg: 'bg-blue-50' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Ringkasan Aktivitas</h2>
        <p className="mt-2 text-gray-500 font-medium">Pantau performa bisnis dan pesanan terbaru hari ini.</p>
        {galat && <p className="mt-2 text-sm text-red-600" role="alert">{galat}</p>}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex items-center gap-5 hover-lift transition-all">
            <div className={`p-4 rounded-2xl ${stat.bg}`}>
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-500 mb-1">{stat.name}</p>
              <p className="text-4xl font-black text-gray-900 tracking-tight">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h3 className="text-xl font-extrabold text-gray-900">Pesanan Terbaru</h3>
          <Link to="/admin/orders" className="text-sm font-bold text-[#aa3bff] flex items-center gap-1 hover:text-[#9228e6] transition-colors">
            Lihat Semua <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-white border-b border-gray-100">
              <tr>
                <th className="px-8 py-4 font-extrabold tracking-wider">ID Pesanan</th>
                <th className="px-8 py-4 font-extrabold tracking-wider">Customer</th>
                <th className="px-8 py-4 font-extrabold tracking-wider">Tanggal</th>
                <th className="px-8 py-4 font-extrabold tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-5 font-mono font-bold text-gray-900">{order.kode_pesanan}</td>
                  <td className="px-8 py-5 font-semibold text-gray-700">{order.pelanggan?.nama}</td>
                  <td className="px-8 py-5 font-medium text-gray-500">{tanggal(order.tanggal_pesanan)}</td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      order.status_pesanan === 'Selesai' ? 'bg-emerald-100 text-emerald-700' :
                      order.status_pesanan === 'Menunggu Pembayaran' ? 'bg-orange-100 text-orange-700' :
                      order.status_pesanan === 'Dibatalkan' ? 'bg-red-100 text-red-700' :
                      'bg-blue-100 text-blue-700'
                    }`}>
                      {order.status_pesanan}
                    </span>
                  </td>
                </tr>
              ))}
              {data && orders.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-8 py-12 text-center text-gray-500 font-medium">
                    Belum ada pesanan masuk.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
