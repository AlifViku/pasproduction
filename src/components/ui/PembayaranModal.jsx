import { useState, useEffect } from 'react';
import { X, CheckCircle, QrCode, ArrowRight, MessageSquare, Upload } from 'lucide-react';
import { api } from '../../lib/api';
import { rupiah, labelSkema } from '../../lib/format';

// Payment gateway sekarang di-bypass di backend (langsung lunas); nanti diganti Solosmartpay tanpa mengubah modal ini.
export default function PembayaranModal({ isOpen, onClose, order, onSelesai }) {
  const pelunasan = (order?.total_dibayar || 0) > 0;
  const [paymentScheme, setPaymentScheme] = useState(pelunasan ? 'pelunasan' : 'dp');
  const [channel, setChannel] = useState('qris');
  const [step, setStep] = useState('select');
  const [hasil, setHasil] = useState(null);
  const [error, setError] = useState('');
  const [bukti, setBukti] = useState(null);
  const [infoRekening, setInfoRekening] = useState(null);

  useEffect(() => {
    if (isOpen && pelunasan) {
      api.get('/info-rekening').then(res => setInfoRekening(res.info_rekening || '')).catch(() => setInfoRekening(''));
    }
  }, [isOpen, pelunasan]);

  if (!isOpen || !order) return null;

  const totalPrice = order.total_harga;
  const dpAmount = Math.round(totalPrice * 0.5);
  const sisa = order.sisa_tagihan ?? totalPrice;
  const manual = paymentScheme === 'manual';
  const amountToPay = paymentScheme === 'dp' ? dpAmount : paymentScheme === 'lunas' ? totalPrice : sisa;

  const handleProcessPayment = async () => {
    setError('');
    if (manual && !bukti) {
      setError('Pilih file bukti transfer dulu.');
      return;
    }
    setStep('processing');
    try {
      let res;
      if (manual) {
        const fd = new FormData();
        fd.append('bukti_transfer', bukti);
        res = await api.post(`/pesanan/${order.id}/bukti-pelunasan`, fd);
      } else {
        res = await api.post(`/pesanan/${order.id}/bayar`, { skema: paymentScheme, kanal: channel });
      }
      setHasil(res.data);
      setStep('success');
    } catch (err) {
      setError(err.message);
      setStep('select');
    }
  };

  const handleFinish = () => {
    onSelesai();
    onClose();
  };

  const kartuSkema = (nilai, judul, nominal, catatan) => (
    <button
      type="button"
      onClick={() => setPaymentScheme(nilai)}
      className={`p-3.5 rounded-2xl border-2 text-left transition-all ${paymentScheme === nilai ? 'border-purple-600 bg-purple-50/50 shadow-sm' : 'border-gray-200 hover:border-gray-300'}`}
    >
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-bold text-gray-900">{judul}</span>
        <span className="w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center border-purple-600">
          {paymentScheme === nilai && <div className="w-1.5 h-1.5 bg-purple-600 rounded-full" />}
        </span>
      </div>
      <span className="text-sm font-extrabold text-purple-700 block">{nominal}</span>
      <span className="text-[10px] text-gray-500 block mt-0.5">{catatan}</span>
    </button>
  );

  const kanal = [
    { id: 'qris', judul: 'QRIS (Semua Bank & E-Wallet)', ket: 'BCA, Mandiri, GoPay, OVO, ShopeePay, Dana', ikon: <QrCode className="w-5 h-5 text-purple-600" /> },
    { id: 'va_bca', judul: 'BCA Virtual Account', ikon: <span className="text-xs font-extrabold text-blue-800 bg-blue-50 px-2 py-0.5 rounded">BCA</span> },
    { id: 'va_mandiri', judul: 'Mandiri Virtual Account', ikon: <span className="text-xs font-extrabold text-yellow-800 bg-yellow-50 px-2 py-0.5 rounded">MANDIRI</span> },
  ];

  return (
    <div className="fixed inset-0 z-[250] bg-black/75 backdrop-blur-md flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200 border border-gray-100" role="dialog" aria-modal="true" aria-labelledby="judul-pembayaran">

        <div className="px-6 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white flex items-center justify-between">
          <div>
            <span id="judul-pembayaran" className="font-extrabold text-base tracking-tight">{pelunasan ? 'Pelunasan Pesanan' : 'Pembayaran Pesanan'}</span>
            <p className="text-[11px] text-white/80">PAS Production</p>
          </div>
          {step !== 'success' && (
            <button onClick={onClose} aria-label="Tutup" className="p-1.5 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {step === 'select' && (
          <div className="p-6 overflow-y-auto space-y-5">
            <div className="flex justify-between items-center bg-gray-50 p-3 rounded-2xl border border-gray-100 text-xs">
              <div>
                <span className="text-gray-400 block text-[10px]">ID Pesanan</span>
                <span className="font-mono font-bold text-gray-800">{order.kode_pesanan}</span>
              </div>
              <div className="text-right">
                <span className="text-gray-400 block text-[10px]">Total Pesanan</span>
                <span className="font-mono font-bold text-gray-800">{rupiah(totalPrice)}</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-800 block mb-2">1. Pilih Skema Pembayaran:</label>
              <div className="grid grid-cols-2 gap-3">
                {pelunasan ? (
                  <>
                    {kartuSkema('pelunasan', 'Bayar Online', rupiah(sisa), 'QRIS atau virtual account')}
                    {kartuSkema('manual', 'Transfer Manual', rupiah(sisa), 'Unggah bukti, dicek admin')}
                  </>
                ) : (
                  <>
                    {kartuSkema('dp', 'Uang Muka (DP 50%)', rupiah(dpAmount), `Sisa ${rupiah(totalPrice - dpAmount)} saat selesai`)}
                    {kartuSkema('lunas', 'Pembayaran Lunas', rupiah(totalPrice), 'Tanpa tagihan sisa')}
                  </>
                )}
              </div>
            </div>

            {manual ? (
              <div className="space-y-3">
                <label className="text-xs font-bold text-gray-800 block">2. Transfer ke rekening berikut, lalu unggah buktinya:</label>
                <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 text-xs text-gray-700 whitespace-pre-line">
                  {infoRekening === null ? 'Memuat info rekening...' : infoRekening || 'Admin belum mengisi info rekening. Tanyakan lewat WhatsApp sebelum transfer.'}
                </div>
                <label className="flex items-center gap-3 p-3 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-50">
                  <Upload className="w-5 h-5 text-purple-600 shrink-0" />
                  <span className="text-xs font-bold text-gray-800 truncate">{bukti ? bukti.name : 'Pilih file bukti transfer (JPG, PNG, WEBP, PDF, maks 5 MB)'}</span>
                  <input type="file" accept="image/png,image/jpeg,image/webp,application/pdf" className="sr-only" onChange={(e) => setBukti(e.target.files?.[0] || null)} />
                </label>
              </div>
            ) : (
              <div>
                <label className="text-xs font-bold text-gray-800 block mb-2">2. Pilih Metode Pembayaran:</label>
                <div className="space-y-2">
                  {kanal.map(k => (
                    <label key={k.id} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${channel === k.id ? 'border-purple-600 bg-purple-50/30' : 'border-gray-200 hover:bg-gray-50'}`}>
                      <div className="flex items-center gap-3">
                        <input type="radio" name="kanal" checked={channel === k.id} onChange={() => setChannel(k.id)} className="accent-purple-600" />
                        <div>
                          <span className="text-xs font-bold text-gray-800 block">{k.judul}</span>
                          {k.ket && <span className="text-[10px] text-gray-400">{k.ket}</span>}
                        </div>
                      </div>
                      {k.ikon}
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="p-4 bg-gradient-to-r from-gray-900 to-indigo-950 text-white rounded-2xl flex justify-between items-center shadow-lg">
              <div>
                <span className="text-[11px] text-gray-300 block">Total Tagihan Saat Ini:</span>
                <span className="text-xs font-semibold text-purple-300">{manual ? 'Transfer manual' : labelSkema[paymentScheme]}</span>
              </div>
              <span className="text-2xl font-black text-white">{rupiah(amountToPay)}</span>
            </div>

            {error && <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 p-3 rounded-xl" role="alert">{error}</p>}

            <button
              type="button"
              onClick={handleProcessPayment}
              className="w-full py-3.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-extrabold rounded-2xl text-sm shadow-xl shadow-purple-600/30 flex items-center justify-center gap-2 transition-all"
            >
              {manual ? 'Kirim Bukti Transfer' : 'Bayar Sekarang'} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {step === 'processing' && (
          <div className="p-10 flex flex-col items-center justify-center space-y-4 text-center">
            <div className="w-14 h-14 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
            <h4 className="text-base font-bold text-gray-900">{manual ? 'Mengunggah bukti transfer...' : `Memproses pembayaran ${rupiah(amountToPay)}...`}</h4>
          </div>
        )}

        {step === 'success' && hasil && (
          <div className="p-6 overflow-y-auto space-y-5 animate-in fade-in duration-300">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md">
                <CheckCircle className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-extrabold text-gray-900">
                {hasil.status_pembayaran === 'Lunas' ? 'Pembayaran Berhasil' : 'Bukti Transfer Terkirim'}
              </h4>
              <p className="text-xs text-gray-500">
                {hasil.status_pembayaran === 'Lunas' ? 'Pesanan kamu masuk antrean produksi.' : 'Admin akan mengecek bukti transfer kamu.'}
              </p>
            </div>

            <div className="bg-gray-50 p-4 rounded-2xl border border-gray-200 text-xs space-y-2">
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">ID Pesanan:</span>
                <span className="font-mono font-bold text-gray-900">{order.kode_pesanan}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">Skema:</span>
                <span className="font-bold text-purple-700">{labelSkema[hasil.skema_pembayaran]}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-gray-500">Nominal:</span>
                <span className="font-extrabold text-emerald-600 text-sm">{rupiah(hasil.nominal_bayar)}</span>
              </div>
              {hasil.sisa_tagihan > 0 && (
                <div className="flex justify-between pt-1">
                  <span className="text-orange-600 font-bold">Sisa Pembayaran (Pelunasan):</span>
                  <span className="font-bold text-orange-600">{rupiah(hasil.sisa_tagihan)}</span>
                </div>
              )}
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex gap-2 text-[11px] text-emerald-800 leading-relaxed">
              <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Rincian pembayaran dikirim ke WhatsApp {order.nomor_whatsapp} selama notifikasi WhatsApp toko aktif.</span>
            </div>

            <button
              type="button"
              onClick={handleFinish}
              className="w-full py-3.5 bg-gray-900 hover:bg-black text-white font-extrabold rounded-2xl text-xs sm:text-sm shadow-xl transition-all"
            >
              Tutup
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
