import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { Wallet, TrendingUp, CheckCircle2, Clock, Printer, CreditCard, ArrowDownRight, ArrowUpRight, Search } from 'lucide-react';

export default function AdminFinances() {
  const orders = useStore(state => state.orders);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Hitung total penerimaan / keuangan dari pesanan yang sah (bukan dibatalkan / menunggu pembayaran)
  const validOrders = orders.filter(o => !['Menunggu Pembayaran', 'Dibatalkan'].includes(o.status));
  const totalPendapatan = validOrders.reduce((sum, o) => sum + (o.totalPrice || 0), 0);

  const lunasOrders = orders.filter(o => ['Pembayaran Diterima', 'Diproses', 'Selesai'].includes(o.status));
  const pendingOrders = orders.filter(o => o.status === 'Menunggu Verifikasi');
  const rataRataNilai = validOrders.length > 0 ? Math.round(totalPendapatan / validOrders.length) : 0;

  // Filter daftar transaksi
  const filteredOrders = orders.filter(order => {
    const matchesSearch = 
      order.id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (order.productName && order.productName.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterStatus === 'all') return true;
    if (filterStatus === 'lunas') return ['Pembayaran Diterima', 'Diproses', 'Selesai'].includes(order.status);
    if (filterStatus === 'pending') return order.status === 'Menunggu Verifikasi';
    if (filterStatus === 'unpaid') return order.status === 'Menunggu Pembayaran';
    return true;
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Data Keuangan</h2>
          <p className="mt-2 text-gray-500 font-medium">Laporan penerimaan dana, rekapitulasi omzet, dan rincian transaksi pemesanan baju custom.</p>
        </div>
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 px-4 py-2.5 rounded-xl border border-gray-200 font-bold text-sm shadow-sm transition-all print:hidden"
        >
          <Printer className="w-4 h-4 text-gray-500" /> Cetak Laporan
        </button>
      </div>

      {/* Kartu Ringkasan Metrik Finansial */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex items-center gap-5">
          <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-600">
            <Wallet className="h-8 w-8" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 mb-1">Total Pendapatan</p>
            <p className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">
              Rp {totalPendapatan.toLocaleString('id-ID')}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex items-center gap-5">
          <div className="p-4 rounded-2xl bg-blue-50 text-blue-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 mb-1">Transaksi Berhasil</p>
            <p className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">
              {lunasOrders.length} <span className="text-sm font-medium text-gray-400">Pesanan</span>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex items-center gap-5">
          <div className="p-4 rounded-2xl bg-orange-50 text-orange-600">
            <Clock className="h-8 w-8" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 mb-1">Menunggu Verifikasi</p>
            <p className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">
              {pendingOrders.length} <span className="text-sm font-medium text-gray-400">Pesanan</span>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex items-center gap-5">
          <div className="p-4 rounded-2xl bg-purple-50 text-purple-600">
            <TrendingUp className="h-8 w-8" />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 mb-1">Rata-rata Nilai Order</p>
            <p className="text-2xl lg:text-3xl font-black text-gray-900 tracking-tight">
              Rp {rataRataNilai.toLocaleString('id-ID')}
            </p>
          </div>
        </div>
      </div>

      {/* Tabel Rincian Data Transaksi Keuangan */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Kontrol Filter & Pencarian */}
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-gray-50/50 print:hidden">
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto">
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filterStatus === 'all' ? 'bg-[#aa3bff] text-white shadow-md shadow-purple-500/20' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              Semua Transaksi ({orders.length})
            </button>
            <button
              onClick={() => setFilterStatus('lunas')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filterStatus === 'lunas' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              Lunas / Diproses ({lunasOrders.length})
            </button>
            <button
              onClick={() => setFilterStatus('pending')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filterStatus === 'pending' ? 'bg-orange-600 text-white shadow-md shadow-orange-500/20' : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              Menunggu Verifikasi ({pendingOrders.length})
            </button>
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari ID / Pelanggan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs font-medium bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#aa3bff]/20 focus:border-[#aa3bff] transition-all"
            />
          </div>
        </div>

        {/* Tabel Data Keuangan */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-4 font-extrabold tracking-wider">ID Pesanan</th>
                <th className="px-8 py-4 font-extrabold tracking-wider">Pelanggan</th>
                <th className="px-8 py-4 font-extrabold tracking-wider">Tanggal</th>
                <th className="px-8 py-4 font-extrabold tracking-wider">Rincian Order</th>
                <th className="px-8 py-4 font-extrabold tracking-wider">Metode / Gateway</th>
                <th className="px-8 py-4 font-extrabold tracking-wider text-right">Nominal Tagihan</th>
                <th className="px-8 py-4 font-extrabold tracking-wider text-center">Status Pembayaran</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredOrders.map(order => {
                const isLunas = ['Pembayaran Diterima', 'Diproses', 'Selesai'].includes(order.status);
                const isPending = order.status === 'Menunggu Verifikasi';
                const isCancelled = order.status === 'Dibatalkan';

                return (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-8 py-5 font-mono font-bold text-gray-900">
                      {order.id}
                    </td>
                    <td className="px-8 py-5 font-semibold text-gray-800">
                      <div>{order.customerName}</div>
                      <div className="text-xs text-gray-400 font-mono font-normal mt-0.5">{order.customerPhone || '-'}</div>
                    </td>
                    <td className="px-8 py-5 font-medium text-gray-500 text-xs">
                      {new Date(order.createdAt).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="px-8 py-5 text-xs text-gray-600">
                      <div className="font-semibold text-gray-900">{order.productName || 'Baju Custom'}</div>
                      <div>{order.quantity} pcs ({order.fabric || 'Cotton Combed'})</div>
                    </td>
                    <td className="px-8 py-5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                        <CreditCard className="w-3.5 h-3.5" /> Mayar Gateway
                      </span>
                    </td>
                    <td className="px-8 py-5 font-bold text-right text-gray-900 font-mono text-base">
                      Rp {(order.totalPrice || 0).toLocaleString('id-ID')}
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                        isLunas ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' :
                        isPending ? 'bg-orange-100 text-orange-700 border border-orange-200' :
                        isCancelled ? 'bg-red-100 text-red-700 border border-red-200' :
                        'bg-gray-100 text-gray-700 border border-gray-200'
                      }`}>
                        {isLunas ? 'Lunas' : order.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-8 py-12 text-center text-gray-500 font-medium">
                    Tidak ada transaksi keuangan yang ditemukan.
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
