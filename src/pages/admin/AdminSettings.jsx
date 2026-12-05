import { useState, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  MessageSquare,
  RefreshCw,
  Key,
  Smartphone,
  Check,
  AlertCircle,
  Eye,
  EyeOff,
  Send,
  ExternalLink,
  CheckCircle2,
  FileText,
  Settings2,
  Radio,
  Landmark,
  Sparkles,
} from 'lucide-react';
import { api } from '../../lib/api';
import { rupiah, tanggal, labelUkuran } from '../../lib/format';

const PREFERENSI = [
  { key: 'pelanggan_pesanan_baru', label: <>Kirim rincian invoice ke <strong>Customer</strong> saat pesanan baru dibuat</> },
  { key: 'admin_pesanan_baru', label: <>Kirim alert ke <strong>Admin</strong> saat pesanan baru masuk</> },
  { key: 'pelanggan_pembayaran', label: <>Kirim notifikasi ke <strong>Customer</strong> saat pembayaran diterima/ditolak</> },
  { key: 'pelanggan_status', label: <>Kirim notifikasi ke <strong>Customer</strong> saat status produksi di-update</> },
  { key: 'admin_bukti_pelunasan', label: <>Kirim alert ke <strong>Admin</strong> saat customer mengunggah bukti pelunasan</>, lebar: true },
];

export default function AdminSettings() {
  // Token Fonnte dan API key Gemini tidak pernah dikirim balik oleh backend; yang diketahui hanya sudah terisi atau belum.
  const [pengaturan, setPengaturan] = useState(null);
  const [token, setToken] = useState('');
  const [adminPhone, setAdminPhone] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [galat, setGalat] = useState('');

  const [rekening, setRekening] = useState('');
  const [geminiKey, setGeminiKey] = useState('');
  const [geminiModel, setGeminiModel] = useState('');
  const [simpanLainBerhasil, setSimpanLainBerhasil] = useState(false);

  // Device status state
  const [deviceInfo, setDeviceInfo] = useState(null);
  const [checkingDevice, setCheckingDevice] = useState(false);
  const [deviceError, setDeviceError] = useState(null);

  // Test message state
  const [testTarget, setTestTarget] = useState('');
  const [testMessage, setTestMessage] = useState('Tes notifikasi WhatsApp PAS Production. Kalau pesan ini masuk, koneksi Fonnte sudah jalan.');
  const [sendingTest, setSendingTest] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const terapkan = (p) => {
    setPengaturan(p);
    setAdminPhone(p.admin_whatsapp_phone || '');
    setRekening(p.info_rekening || '');
    setGeminiModel(p.gemini_model || p.pilihan_model_gemini[0]);
  };

  const handleCheckDevice = async () => {
    setCheckingDevice(true);
    setDeviceError(null);
    try {
      const res = await api.post('/admin/pengaturan/cek-perangkat');
      setDeviceInfo(res);
      if (!res.terhubung) setDeviceError(res.pesan);
    } catch (err) {
      setDeviceError(err.message);
    } finally {
      setCheckingDevice(false);
    }
  };

  useEffect(() => {
    api.get('/admin/pengaturan')
      .then(p => {
        terapkan(p);
        setTestTarget(p.admin_whatsapp_phone || '');
        if (p.fonnte_token_terisi) handleCheckDevice();
      })
      .catch(err => setGalat(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const simpan = async (data) => {
    const p = await api.put('/admin/pengaturan', data);
    terapkan(p);
    return p;
  };

  const handleSaveFonnte = async (e) => {
    e.preventDefault();
    setGalat('');
    try {
      await simpan({ fonnte_token: token.trim() || null, admin_whatsapp_phone: adminPhone.trim() || null });
      setToken('');
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
      handleCheckDevice();
    } catch (err) {
      setGalat(err.message);
    }
  };

  const handleToggleSetting = async (key) => {
    try {
      await simpan({ preferensi_notifikasi: { [key]: !pengaturan.preferensi_notifikasi[key] } });
    } catch (err) {
      setGalat(err.message);
    }
  };

  const handleSimpanLain = async (e) => {
    e.preventDefault();
    setGalat('');
    try {
      await simpan({ info_rekening: rekening.trim() || null, gemini_api_key: geminiKey.trim() || null, gemini_model: geminiModel });
      setGeminiKey('');
      setSimpanLainBerhasil(true);
      setTimeout(() => setSimpanLainBerhasil(false), 2500);
    } catch (err) {
      setGalat(err.message);
    }
  };

  const handleSendTestMessage = async (e) => {
    e.preventDefault();
    setSendingTest(true);
    setTestResult(null);
    try {
      const res = await api.post('/admin/whatsapp/kirim', { nomor: testTarget.trim(), pesan: testMessage.trim() });
      setTestResult({ type: 'success', text: res.message });
    } catch (err) {
      setTestResult({ type: 'error', text: err.message });
    } finally {
      setSendingTest(false);
    }
  };

  const handleGenerateReport = async () => {
    try {
      const res = await api.get('/admin/pesanan', { per_halaman: 500 });
      const doc = new jsPDF();
      doc.text('Laporan Pemesanan PAS Production', 14, 15);
      autoTable(doc, {
        startY: 25,
        head: [['Kode', 'Tanggal', 'Customer', 'Produk', 'Ukuran', 'Jumlah', 'Total', 'Status']],
        body: res.data.map((o) => [
          o.kode_pesanan,
          tanggal(o.tanggal_pesanan),
          o.pelanggan?.nama || '-',
          o.produk?.nama_produk || '-',
          (o.detail || []).map(d => `${d.kuantitas}x ${labelUkuran(d)}`).join(', '),
          `${o.total_kuantitas} pcs`,
          rupiah(o.total_harga),
          o.status_pesanan,
        ]),
      });
      doc.save('Laporan_PAS_Production.pdf');
    } catch (err) {
      alert(err.message);
    }
  };

  const isConnected = !!deviceInfo?.terhubung;

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-6xl">
      <div>
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight flex items-center gap-3">
          <Settings2 className="w-8 h-8 text-[#aa3bff]" />
          Pengaturan Sistem & Integrasi
        </h2>
        <p className="mt-1 text-gray-500 font-medium">
          Kelola WhatsApp Gateway Fonnte, rekening pembayaran, Gemini AI, dan unduh laporan pemesanan.
        </p>
        {galat && <p className="mt-2 text-sm font-semibold text-red-600" role="alert">{galat}</p>}
      </div>

      {/* SECTION 1: FONNTE WHATSAPP GATEWAY */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        {/* Card Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-r from-emerald-50 via-teal-50 to-green-50/50 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25 shrink-0">
              <MessageSquare className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-extrabold text-gray-900">
                  Integrasi WhatsApp Gateway (Fonnte API)
                </h3>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  {pengaturan?.fonnte_token_terisi ? 'Token tersimpan' : 'Belum diatur'}
                </span>
              </div>
              <p className="text-sm text-gray-600 mt-0.5">
                Kirim notifikasi otomatis ke WhatsApp pelanggan & tim admin.
              </p>
            </div>
          </div>

          <a
            href="https://fonnte.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-white px-3.5 py-2 rounded-xl border border-emerald-200 shadow-sm hover:bg-emerald-50 transition-colors"
          >
            Dashboard Fonnte <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {/* Device Live Status Banner */}
          <div className="p-5 rounded-2xl border bg-gray-50/80 border-gray-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Status Perangkat WhatsApp:
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold ${
                    isConnected
                      ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                      : 'bg-amber-100 text-amber-800 border border-amber-300'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                    }`}
                  ></span>
                  {checkingDevice
                    ? 'MEMERIKSA...'
                    : isConnected
                    ? 'TERHUBUNG (CONNECT)'
                    : deviceInfo
                    ? 'TIDAK TERHUBUNG'
                    : 'BELUM DIPERIKSA'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-gray-600 pt-1">
                <span>
                  No. WhatsApp:{' '}
                  <strong className="text-gray-900 font-mono">{deviceInfo?.perangkat || '-'}</strong>
                </span>
                <span>
                  Paket: <strong className="text-gray-900">{deviceInfo?.paket || '-'}</strong>
                </span>
                <span>
                  Sisa Kuota:{' '}
                  <strong className="text-emerald-600 font-bold">{deviceInfo?.kuota ?? '-'} pesan</strong>
                </span>
                <span>
                  Masa Berlaku: <strong className="text-gray-900">{deviceInfo?.kedaluwarsa || '-'}</strong>
                </span>
              </div>

              {deviceError && (
                <p className="text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 mt-2 font-medium">
                  {deviceError}
                </p>
              )}
              {deviceInfo && !isConnected && pengaturan?.fonnte_token_terisi && (
                <p className="text-xs text-amber-700 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 mt-2 font-medium">
                  Buka{' '}
                  <a href="https://fonnte.com" target="_blank" rel="noreferrer" className="underline font-bold">
                    fonnte.com
                  </a>{' '}
                  lalu scan QR Code WhatsApp di menu Device supaya pesan bisa terkirim.
                </p>
              )}
            </div>

            <button
              onClick={handleCheckDevice}
              disabled={checkingDevice}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 text-xs font-bold transition-all shadow-sm shrink-0"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingDevice ? 'animate-spin' : ''}`} />
              Periksa Status Koneksi
            </button>
          </div>

          {/* Form Credentials */}
          <form onSubmit={handleSaveFonnte} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Token */}
              <div>
                <label htmlFor="fonnte-token" className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-emerald-600" /> Fonnte API Token
                </label>
                <div className="relative">
                  <input
                    id="fonnte-token"
                    type={showToken ? 'text' : 'password'}
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder={pengaturan?.fonnte_token_terisi ? 'Token tersimpan. Isi untuk mengganti.' : 'Masukkan token dari Fonnte...'}
                    className="w-full text-sm font-mono px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white pr-12 transition-all font-semibold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowToken(!showToken)}
                    aria-label={showToken ? 'Sembunyikan token' : 'Tampilkan token'}
                    className="absolute right-3 top-3 text-gray-400 hover:text-gray-700"
                  >
                    {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-gray-500 mt-1.5">
                  Token disimpan terenkripsi di server dan tidak ditampilkan lagi. Kosongkan kalau tidak mau mengganti.
                </p>
              </div>

              {/* Admin Phone */}
              <div>
                <label htmlFor="admin-phone" className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-600" /> Nomor WhatsApp Admin (Notifikasi)
                </label>
                <input
                  id="admin-phone"
                  type="text"
                  value={adminPhone}
                  onChange={(e) => setAdminPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full text-sm font-mono px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white transition-all font-semibold"
                />
                <p className="text-[11px] text-gray-500 mt-1.5">
                  Menerima notifikasi saat pesanan baru masuk atau bukti pelunasan diunggah. Nomor ini juga dipakai tombol "Tanya CS" di halaman pelanggan.
                </p>
              </div>
            </div>

            {/* Notification Automation Toggles */}
            <div className="border border-gray-200 rounded-2xl p-5 bg-gray-50/50 space-y-4">
              <h4 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Radio className="w-4 h-4 text-emerald-600" />
                Otomatisasi Notifikasi WhatsApp:
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-medium text-gray-700">
                {PREFERENSI.map(({ key, label, lebar }) => (
                  <label key={key} className={`flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200 cursor-pointer hover:border-emerald-300 transition-colors ${lebar ? 'sm:col-span-2' : ''}`}>
                    <input
                      type="checkbox"
                      checked={!!pengaturan?.preferensi_notifikasi[key]}
                      disabled={!pengaturan}
                      onChange={() => handleToggleSetting(key)}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={!pengaturan}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-lg shadow-emerald-600/25 transition-all cursor-pointer hover:-translate-y-0.5 disabled:opacity-50"
              >
                <Check className="w-4 h-4" /> Simpan Konfigurasi WhatsApp
              </button>

              {saveSuccess && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 animate-in fade-in flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> Konfigurasi tersimpan
                </span>
              )}
            </div>
          </form>

          {/* Test WhatsApp Dispatcher */}
          <div className="border-t border-gray-100 pt-6">
            <h4 className="text-sm font-extrabold text-gray-900 mb-1 flex items-center gap-2">
              <Send className="w-4 h-4 text-emerald-600" />
              Uji Coba Pengiriman Pesan WhatsApp
            </h4>
            <p className="text-xs text-gray-500 mb-4">
              Kirim pesan percobaan untuk memastikan token dan koneksi Fonnte berjalan.
            </p>

            <form onSubmit={handleSendTestMessage} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div>
                <label htmlFor="tes-nomor" className="block text-xs font-semibold text-gray-700 mb-1">
                  Nomor WhatsApp Tujuan
                </label>
                <input
                  id="tes-nomor"
                  type="text"
                  required
                  value={testTarget}
                  onChange={(e) => setTestTarget(e.target.value)}
                  placeholder="081234567890"
                  className="w-full text-xs font-mono px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white font-bold"
                />
              </div>

              <div className="md:col-span-2 flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label htmlFor="tes-pesan" className="block text-xs font-semibold text-gray-700 mb-1">
                    Isi Pesan Uji Coba
                  </label>
                  <input
                    id="tes-pesan"
                    type="text"
                    required
                    value={testMessage}
                    onChange={(e) => setTestMessage(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none bg-white"
                  />
                </div>
                <div className="sm:self-end">
                  <button
                    type="submit"
                    disabled={sendingTest}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gray-900 hover:bg-black text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all disabled:opacity-50 h-[38px] cursor-pointer"
                  >
                    {sendingTest ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Mengirim...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Kirim Uji Coba</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>

            {testResult && (
              <div
                role="status"
                className={`mt-4 p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  testResult.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {testResult.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{testResult.text}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 2: REKENING & GEMINI */}
      <form onSubmit={handleSimpanLain} className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-purple-50 text-[#aa3bff] rounded-xl">
            <Landmark className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Rekening Pembayaran & Gemini AI</h3>
            <p className="text-sm text-gray-500">Rekening tampil ke pelanggan saat pelunasan manual. Harga produk diatur di menu Kelola Produk.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="rekening" className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-2">Info Rekening Transfer</label>
            <textarea
              id="rekening"
              rows={5}
              value={rekening}
              onChange={(e) => setRekening(e.target.value)}
              placeholder={'Contoh:\nBCA 1234567890 a.n. Nama Pemilik'}
              className="w-full text-sm px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#aa3bff]/20 focus:border-[#aa3bff] outline-none bg-white resize-none"
            />
          </div>
          <div className="space-y-4">
            <div>
              <label htmlFor="gemini-key" className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#aa3bff]" /> API Key Gemini
              </label>
              <input
                id="gemini-key"
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder={pengaturan?.gemini_api_key_terisi ? 'API key tersimpan. Isi untuk mengganti.' : 'Tempel API key dari Google AI Studio'}
                className="w-full text-sm font-mono px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#aa3bff]/20 focus:border-[#aa3bff] outline-none bg-white"
              />
            </div>
            <div>
              <label htmlFor="gemini-model" className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-2">Model Gemini</label>
              <select
                id="gemini-model"
                value={geminiModel}
                onChange={(e) => setGeminiModel(e.target.value)}
                className="w-full text-sm px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#aa3bff]/20 focus:border-[#aa3bff] outline-none bg-white"
              >
                {(pengaturan?.pilihan_model_gemini || []).map(m => <option key={m} value={m}>{m}</option>)}
              </select>
              <p className="text-[11px] text-gray-500 mt-1.5">Kalau model ini gagal, backend otomatis mencoba model lain.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button type="submit" disabled={!pengaturan} className="inline-flex items-center gap-2 bg-gray-900 hover:bg-black text-white font-bold text-sm px-6 py-3 rounded-xl transition-all disabled:opacity-50">
            <Check className="w-4 h-4" /> Simpan
          </button>
          {simpanLainBerhasil && (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Tersimpan
            </span>
          )}
        </div>
      </form>

      {/* SECTION 3: REPORT GENERATION */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Laporan Pemesanan (PDF)</h3>
            <p className="text-sm text-gray-500">Unduh rekap seluruh pesanan ke dokumen PDF.</p>
          </div>
        </div>

        <button
          onClick={handleGenerateReport}
          className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-bold text-sm shadow-md shadow-emerald-600/20 transition-all cursor-pointer hover:-translate-y-0.5 shrink-0"
        >
          <FileText className="w-4 h-4" />
          Unduh Laporan PDF
        </button>
      </div>
    </div>
  );
}
