import { useState, useEffect } from 'react';
import { X, Send, MessageSquare, ExternalLink, Check, AlertCircle } from 'lucide-react';
import { api } from '../../lib/api';
import { rupiah, nomorWa } from '../../lib/format';

export default function WhatsappCustomerModal({ isOpen, onClose, order }) {
  const [targetPhone, setTargetPhone] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null); // { type: 'success' | 'error', text: '' }
  const [infoRekening, setInfoRekening] = useState('');

  const customerName = order?.pelanggan?.nama || 'Customer';
  const orderId = order?.kode_pesanan || '';
  const tagihan = order && order.total_dibayar > 0 ? order.sisa_tagihan : order?.total_harga;

  const presets = [
    {
      title: 'Konfirmasi Desain & Bahan',
      text: `Halo, ${customerName}!

Kami dari tim PAS Production ingin konfirmasi detail desain dan bahan untuk pesanan ${orderId}. Kabari kami kalau ada permintaan khusus atau penyesuaian posisi sablon ya kak. Terima kasih!`,
    },
    {
      title: 'Rincian Rekening Pembayaran',
      text: `Halo, ${customerName}!

Berikut rekening pembayaran untuk pesanan ${orderId} sebesar ${rupiah(tagihan)}:

${infoRekening || '[Info rekening belum diisi di menu Pengaturan]'}

Setelah transfer, unggah buktinya lewat halaman Riwayat Pesanan atau balas pesan ini ya kak. Terima kasih!`,
    },
    {
      title: 'Pesanan Siap Dikirim / Ambil',
      text: `Halo, ${customerName}!

Pesanan ${orderId} sudah selesai dipacking dan siap dikirim ke alamat kakak atau diambil di workshop kami. Terima kasih atas kepercayaannya!`,
    },
    {
      title: 'Pengingat Pelunasan Pesanan',
      text: `Halo, ${customerName}!

Pesanan ${orderId} sudah selesai dikerjakan. Mohon lunasi sisa tagihan ${rupiah(tagihan)} supaya paket bisa segera kami kirim. Terima kasih!`,
    },
    {
      title: 'Pemberitahuan Khusus',
      text: `Halo, ${customerName}!

Tim PAS Production ingin menyampaikan informasi terkait pesanan ${orderId}:

[Tulis pesan Anda di sini]

Terima kasih atas kerja samanya!`,
    },
  ];

  useEffect(() => {
    if (!isOpen) return;
    api.get('/admin/pengaturan').then(res => setInfoRekening(res.info_rekening || '')).catch(() => {});
  }, [isOpen]);

  useEffect(() => {
    setTargetPhone(order?.nomor_whatsapp || order?.pelanggan?.nomor_telepon || '');
    setMessage(presets[0].text);
    setStatusMsg(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  if (!isOpen || !order) return null;

  // Dikirim lewat backend (token Fonnte tidak pernah ada di browser) dan tercatat di log notifikasi pesanan.
  const handleSend = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setStatusMsg({ type: 'error', text: 'Pesan tidak boleh kosong.' });
      return;
    }

    setSending(true);
    setStatusMsg(null);
    try {
      const res = await api.post('/admin/whatsapp/kirim', { nomor: targetPhone.trim(), pesan: message.trim(), pesanan_id: order.id });
      setStatusMsg({ type: 'success', text: res.message });
      setTimeout(onClose, 1500);
    } catch (err) {
      setStatusMsg({ type: 'error', text: err.message });
    } finally {
      setSending(false);
    }
  };

  const getWaDirectUrl = () => {
    const num = nomorWa(targetPhone);
    const text = encodeURIComponent(message);
    return `https://wa.me/${num}?text=${text}`;
  };

  return (
    <div className="fixed inset-0 z-[250] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden border border-gray-100 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-emerald-50 via-teal-50 to-green-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/30">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-gray-900 text-base flex items-center gap-2">
                Kirim WhatsApp ke Customer
                <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                  Fonnte
                </span>
              </h3>
              <p className="text-xs text-gray-500">
                Pesanan <span className="font-mono font-bold text-gray-700">{orderId}</span> • {customerName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSend} className="p-6 overflow-y-auto space-y-4">
          {/* Target Phone */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Nomor WhatsApp Penerima
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={targetPhone}
                onChange={(e) => setTargetPhone(e.target.value)}
                placeholder="Contoh: 08123456789 atau 628123456789"
                className="w-full text-sm font-mono font-semibold px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-gray-50/50"
              />
              <span className="absolute right-3 top-2.5 text-xs font-bold text-emerald-600">
                +62
              </span>
            </div>
          </div>

          {/* Quick Presets */}
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Template Pesan:
            </label>
            <div className="flex flex-wrap gap-2">
              {presets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setMessage(preset.text)}
                  className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 transition-colors"
                >
                  {preset.title}
                </button>
              ))}
            </div>
          </div>

          {/* Message Textarea */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
              Isi Pesan WhatsApp
            </label>
            <textarea
              required
              rows={8}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ketik pesan yang ingin dikirim ke pelanggan..."
              className="w-full text-sm p-4 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-gray-50/50 resize-none font-sans leading-relaxed"
            ></textarea>
            <p className="text-[11px] text-gray-400 mt-1">
              Format WhatsApp otomatis: *tebal*, _miring_, ~coret~.
            </p>
          </div>

          {/* Status Message */}
          {statusMsg && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                statusMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {statusMsg.type === 'success' ? (
                <Check className="w-4 h-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* Actions */}
          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              disabled={sending}
              className="flex-1 flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 px-4 rounded-xl shadow-lg shadow-emerald-600/25 transition-all disabled:opacity-50 cursor-pointer"
            >
              {sending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Mengirim Pesan...</span>
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  <span>Kirim Pesan WhatsApp</span>
                </>
              )}
            </button>

            <a
              href={getWaDirectUrl()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-gray-200 rounded-xl text-gray-700 hover:bg-gray-100 text-sm font-bold transition-colors"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Buka WA Web</span>
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
