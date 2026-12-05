import { useState } from 'react';
import { Check, X, Eye, Bell } from 'lucide-react';
import { api, bukaBuktiTransfer } from '../../lib/api';
import { rupiah, tanggal, useMuat } from '../../lib/format';

export default function AdminPayments() {
  const { data, galat, muatUlang } = useMuat(() => Promise.all([
    api.get('/admin/pembayaran', { status: 'Menunggu Verifikasi', per_halaman: 500 }),
    api.get('/admin/pesanan', { per_halaman: 500 }),
  ]));
  const [verificationNotes, setVerificationNotes] = useState({});
  const [reminderSent, setReminderSent] = useState({});
  const [memproses, setMemproses] = useState(null);

  // Tiga jenis baris: bukti pelunasan yang perlu dicek, pesanan DP yang masih punya sisa, dan pesanan yang belum dibayar sama sekali.
  const menunggu = (data?.[0].data || []).map(p => ({
    key: `bayar-${p.id}`, jenis: 'verifikasi', pembayaran: p,
    kode: p.pesanan?.kode_pesanan, nama: p.pelanggan?.nama, waktu: p.tanggal_bayar, nominal: p.nominal_bayar,
  }));
  const idMenunggu = new Set(menunggu.map(r => r.pembayaran.pesanan_id));
  const pesanan = (data?.[1].data || [])
    .filter(o => o.status_pesanan !== 'Dibatalkan' && o.sisa_tagihan > 0 && !idMenunggu.has(o.id))
    .map(o => ({
      key: `pesanan-${o.id}`, jenis: o.total_dibayar > 0 ? 'sisa' : 'belum', pesanan: o,
      kode: o.kode_pesanan, nama: o.pelanggan?.nama, waktu: o.tanggal_pesanan, nominal: o.sisa_tagihan,
    }));
  const pendingPayments = [...menunggu, ...pesanan];

  const handleSendReminder = async (order) => {
    setReminderSent(prev => ({ ...prev, [order.id]: true }));
    try {
      const res = await api.post(`/admin/pesanan/${order.id}/pengingat-pelunasan`);
      alert(res.message);
      if (!res.terkirim) setReminderSent(prev => ({ ...prev, [order.id]: false }));
    } catch (err) {
      alert(err.message);
      setReminderSent(prev => ({ ...prev, [order.id]: false }));
    }
  };

  // Hasil verifikasi dikirim backend ke WhatsApp pelanggan; alasan penolakan wajib diisi.
  const handleVerify = async (pembayaran, status) => {
    const catatan = verificationNotes[pembayaran.id] || '';
    if (status === 'Ditolak' && !catatan.trim()) {
      alert('Tulis alasan penolakan dulu supaya pelanggan tahu apa yang harus diperbaiki.');
      return;
    }
    setMemproses(pembayaran.id);
    try {
      await api.put(`/admin/pembayaran/${pembayaran.id}/verifikasi`, { status, catatan: catatan.trim() || null });
      setVerificationNotes(prev => {
        const newNotes = { ...prev };
        delete newNotes[pembayaran.id];
        return newNotes;
      });
      muatUlang();
    } catch (err) {
      alert(err.message);
    } finally {
      setMemproses(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Verifikasi Pembayaran</h2>
        <p className="mt-2 text-gray-500 font-medium">Tinjau bukti transfer dan terima atau tolak pembayaran.</p>
        {galat && <p className="mt-2 text-sm text-red-600" role="alert">{galat}</p>}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-5 font-extrabold tracking-wider">ID Pesanan & Info</th>
                <th className="px-8 py-5 font-extrabold tracking-wider">Nominal</th>
                <th className="px-8 py-5 font-extrabold tracking-wider">Bukti Transfer</th>
                <th className="px-8 py-5 font-extrabold tracking-wider">Aksi Verifikasi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {pendingPayments.map(row => (
                <tr key={row.key} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-5">
                    <div className="font-mono font-bold text-gray-900">{row.kode}</div>
                    <div className="font-semibold text-gray-700 mt-1">{row.nama}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{tanggal(row.waktu)}</div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="font-bold text-[#aa3bff] text-base">{rupiah(row.nominal)}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{row.jenis === 'belum' ? 'Total pesanan' : 'Sisa pelunasan'}</div>
                  </td>
                  <td className="px-8 py-5">
                    {row.jenis === 'verifikasi' ? (
                      <div className="flex flex-col gap-2">
                        <button onClick={() => bukaBuktiTransfer(row.pembayaran.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#aa3bff] bg-[#aa3bff]/10 px-3 py-1.5 rounded-lg cursor-pointer hover:bg-[#aa3bff]/20 transition-colors w-max">
                          <Eye className="w-4 h-4" /> Lihat Bukti
                        </button>
                        <span className="text-xs text-gray-500">Sudah diunggah</span>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-orange-600 bg-orange-50 px-3 py-1.5 rounded-lg">Belum diunggah</span>
                    )}
                  </td>
                  <td className="px-8 py-5">
                    {row.jenis === 'verifikasi' ? (
                      <div className="space-y-3 min-w-[250px]">
                        <input 
                          type="text" 
                          placeholder="Catatan (wajib kalau ditolak)"
                          aria-label={`Catatan verifikasi ${row.kode}`}
                          value={verificationNotes[row.pembayaran.id] || ''}
                          onChange={(e) => setVerificationNotes({...verificationNotes, [row.pembayaran.id]: e.target.value})}
                          className="w-full text-sm px-4 py-2 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#aa3bff]/20 focus:border-[#aa3bff] bg-gray-50 focus:bg-white transition-all"
                        />
                        <div className="flex gap-2">
                          <button 
                            onClick={() => handleVerify(row.pembayaran, 'Lunas')}
                            disabled={memproses === row.pembayaran.id}
                            className="flex-1 flex items-center justify-center gap-2 bg-emerald-500 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-emerald-600 hover:shadow-lg hover:shadow-emerald-500/20 transition-all disabled:opacity-60"
                          >
                            <Check className="w-4 h-4" /> Terima
                          </button>
                          <button 
                            onClick={() => handleVerify(row.pembayaran, 'Ditolak')}
                            disabled={memproses === row.pembayaran.id}
                            className="flex-1 flex items-center justify-center gap-2 bg-red-500 text-white text-sm font-bold py-2.5 rounded-xl hover:bg-red-600 hover:shadow-lg hover:shadow-red-500/20 transition-all disabled:opacity-60"
                          >
                            <X className="w-4 h-4" /> Tolak
                          </button>
                        </div>
                      </div>
                    ) : row.jenis === 'sisa' ? (
                      <div className="flex flex-col gap-2">
                        <span className="text-xs font-medium text-gray-400">DP sudah dibayar, menunggu pelunasan...</span>
                        <button 
                          onClick={() => handleSendReminder(row.pesanan)}
                          disabled={reminderSent[row.pesanan.id]}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-3 py-1.5 rounded-lg cursor-pointer transition-colors w-max disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          <Bell className="w-3.5 h-3.5" /> {reminderSent[row.pesanan.id] ? 'Pengingat Terkirim' : 'Kirim Pengingat Pelunasan'}
                        </button>
                      </div>
                    ) : (
                      <span className="text-xs font-medium text-gray-400">Menunggu pembayaran customer...</span>
                    )}
                  </td>
                </tr>
              ))}
              {data && pendingPayments.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-8 py-12 text-center">
                     <div className="text-gray-500 font-medium">Tidak ada pembayaran yang perlu diverifikasi.</div>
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
