import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Plus, Trash2, CheckCircle, MessageSquare } from 'lucide-react';
import { api } from '../../lib/api';
import { rupiah, tanggal, useMuat } from '../../lib/format';

const unik = (arr) => [...new Set(arr)];

export default function OrderForm() {
  const { state } = useLocation();
  const currentUser = useStore(s => s.currentUser);
  const navigate = useNavigate();

  const { data: katalog, galat: galatKatalog } = useMuat(() => api.get('/katalog'));
  const { data: desainSaya } = useMuat(() => api.get('/desain'));
  const products = katalog?.produk || [];
  const designs = desainSaya?.data || [];
  const minKuantitas = katalog?.min_kuantitas || 12;

  const [designId, setDesignId] = useState(state?.designId ? String(state.designId) : '');
  const [productId, setProductId] = useState('');
  const [fabric, setFabric] = useState('');
  const [printType, setPrintType] = useState('');
  const [phone, setPhone] = useState(currentUser?.nomor_telepon || '');
  const [notes, setNotes] = useState('');
  const [mengirim, setMengirim] = useState(false);

  // Items State
  const [items, setItems] = useState([]);
  
  // Form State for Adding an Item
  const [sizeType, setSizeType] = useState('standard');
  const [size, setSize] = useState('L');
  const [customSize, setCustomSize] = useState({ panjang_badan: '', lebar_dada: '', panjang_lengan: '', lebar_bahu: '' });
  const [itemQuantity, setItemQuantity] = useState(1);

  // Pilihan bahan dan sablon hanya dari kombinasi yang sudah diberi harga oleh admin.
  const selectedProduct = products.find(p => String(p.id) === productId) || products[0];
  const tierProduk = selectedProduct?.harga || [];
  const pilihanBahan = unik(tierProduk.map(h => h.jenis_bahan));
  const bahanAktif = pilihanBahan.includes(fabric) ? fabric : pilihanBahan[0] || '';
  const pilihanSablon = unik(tierProduk.filter(h => h.jenis_bahan === bahanAktif).map(h => h.jenis_sablon));
  const sablonAktif = pilihanSablon.includes(printType) ? printType : pilihanSablon[0] || '';

  // Calculations
  const totalQuantity = items.reduce((sum, item) => sum + item.kuantitas, 0);

  // Tier ditentukan dari total kuantitas; sebelum minimal tercapai, estimasi memakai tier terendah. Harga final dihitung backend.
  const qtyTier = Math.max(minKuantitas, totalQuantity);
  const currentUnitPrice = tierProduk.find(h => h.jenis_bahan === bahanAktif && h.jenis_sablon === sablonAktif
    && qtyTier >= h.min_kuantitas && (h.maks_kuantitas === null || qtyTier <= h.maks_kuantitas))?.harga_satuan || 0;
  const totalPrice = currentUnitPrice * totalQuantity;

  const handleAddItem = () => {
    if (sizeType === 'custom' && Object.values(customSize).some(v => !v)) {
      alert('Harap lengkapi semua ukuran custom.');
      return;
    }
    if (!(itemQuantity >= 1)) {
      alert('Jumlah tidak boleh kurang dari 1.');
      return;
    }

    const newItem = sizeType === 'standard'
      ? { key: Date.now(), tipe_ukuran: 'standard', ukuran: size, kuantitas: itemQuantity }
      : { key: Date.now(), tipe_ukuran: 'custom', ...Object.fromEntries(Object.entries(customSize).map(([k, v]) => [k, Number(v)])), kuantitas: itemQuantity };

    setItems([...items, newItem]);
    
    // Reset temporary states
    setItemQuantity(1);
    if (sizeType === 'custom') {
       setCustomSize({ panjang_badan: '', lebar_dada: '', panjang_lengan: '', lebar_bahu: '' });
    }
  };

  const handleRemoveItem = (key) => {
    setItems(items.filter(item => item.key !== key));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!designId) {
      alert('Silakan pilih atau buat desain terlebih dahulu.');
      return;
    }
    if (items.length === 0) {
      alert('Anda belum menambahkan satupun ukuran ke daftar pesanan.');
      return;
    }
    if (totalQuantity < minKuantitas) {
      alert(`Total minimal jumlah pemesanan adalah ${minKuantitas} pcs.`);
      return;
    }

    setMengirim(true);
    try {
      await api.post('/pesanan', {
        produk_id: selectedProduct.id,
        desain_id: Number(designId),
        jenis_bahan: bahanAktif,
        jenis_sablon: sablonAktif,
        nomor_whatsapp: phone.trim() || null,
        catatan: notes.trim() || null,
        items: items.map(({ key: _key, ...item }) => item),
      });
      navigate('/status');
    } catch (err) {
      alert(err.message);
    } finally {
      setMengirim(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
        <h2 className="text-3xl font-extrabold text-gray-900 mb-2">Formulir Pemesanan Custom</h2>
        <p className="text-gray-500 mb-8">Lengkapi detail produk, spesifikasi bahan & sablon, dan masukkan variasi ukuran baju yang Anda butuhkan.</p>
        
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1: Desain & Spesifikasi Bahan */}
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 space-y-4">
             <h3 className="text-lg font-bold text-gray-800">1. Desain & Spesifikasi Produk</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Pilih Model Kaos</label>
                  <select value={selectedProduct ? String(selectedProduct.id) : ''} onChange={(e) => setProductId(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#aa3bff] focus:border-[#aa3bff] transition-all bg-white font-medium text-sm">
                    {products.map(p => (
                       <option key={p.id} value={p.id}>{p.nama_produk}</option>
                    ))}
                  </select>
                  {galatKatalog && <p className="mt-2 text-xs text-red-600" role="alert">{galatKatalog}</p>}
                  {katalog && products.length === 0 && <p className="mt-2 text-xs text-red-600">Belum ada produk yang punya harga. Hubungi admin.</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Desain Anda</label>
                  <div className="flex gap-2">
                    <select required value={designId} onChange={(e) => setDesignId(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#aa3bff] bg-white font-medium text-sm">
                      <option value="">Pilih desain</option>
                      {designs.map(d => (
                        <option key={d.id} value={d.id}>Desain #{d.id} · {tanggal(d.dibuat_pada)}</option>
                      ))}
                    </select>
                    <Link to="/design" className="px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-100 whitespace-nowrap text-sm font-bold shadow-sm transition-colors">Buat Desain</Link>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Pilihan Bahan Kain</label>
                  <select value={bahanAktif} onChange={(e) => setFabric(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#aa3bff] focus:border-[#aa3bff] transition-all bg-white font-medium text-sm">
                    {pilihanBahan.map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Pilihan Jenis Sablon / Bordir</label>
                  <select value={sablonAktif} onChange={(e) => setPrintType(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#aa3bff] focus:border-[#aa3bff] transition-all bg-white font-medium text-sm">
                    {pilihanSablon.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
             </div>
          </div>

          {/* Section 2: Items Array */}
          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 space-y-6">
             <div className="flex justify-between items-center">
               <h3 className="text-lg font-bold text-gray-800">2. Rincian Ukuran & Jumlah</h3>
               <span className="text-sm font-medium bg-purple-100 text-purple-700 px-3 py-1 rounded-full border border-purple-200">
                 Min. Order: {minKuantitas} pcs
               </span>
             </div>
             
             {/* Add Item Form */}
             <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
               <div className="flex gap-6 mb-5">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={sizeType === 'standard'} onChange={() => setSizeType('standard')} className="w-4 h-4 text-[#aa3bff] focus:ring-[#aa3bff]" />
                    <span className="text-sm font-semibold text-gray-700">Ukuran Standar</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={sizeType === 'custom'} onChange={() => setSizeType('custom')} className="w-4 h-4 text-[#aa3bff] focus:ring-[#aa3bff]" />
                    <span className="text-sm font-semibold text-gray-700">Ukuran Kustom</span>
                  </label>
               </div>

               <div className="flex flex-col md:flex-row gap-4 items-end">
                 {sizeType === 'standard' ? (
                    <div className="w-full md:w-1/3">
                      <label className="block text-xs font-semibold text-gray-500 mb-1">Ukuran Standar</label>
                      <select value={size} onChange={(e) => setSize(e.target.value)} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-[#aa3bff]">
                        {(katalog?.ukuran || ['S', 'M', 'L', 'XL', 'XXL']).map(u => <option key={u} value={u}>{u}</option>)}
                      </select>
                    </div>
                 ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full md:w-3/4">
                       <div>
                         <label className="block text-xs font-semibold text-gray-500 mb-1">P. Badan (cm)</label>
                         <input type="number" value={customSize.panjang_badan} onChange={e => setCustomSize({...customSize, panjang_badan: e.target.value})} className="w-full p-2.5 border rounded-lg text-sm" />
                       </div>
                       <div>
                         <label className="block text-xs font-semibold text-gray-500 mb-1">L. Dada (cm)</label>
                         <input type="number" value={customSize.lebar_dada} onChange={e => setCustomSize({...customSize, lebar_dada: e.target.value})} className="w-full p-2.5 border rounded-lg text-sm" />
                       </div>
                       <div>
                         <label className="block text-xs font-semibold text-gray-500 mb-1">P. Lengan (cm)</label>
                         <input type="number" value={customSize.panjang_lengan} onChange={e => setCustomSize({...customSize, panjang_lengan: e.target.value})} className="w-full p-2.5 border rounded-lg text-sm" />
                       </div>
                       <div>
                         <label className="block text-xs font-semibold text-gray-500 mb-1">L. Bahu (cm)</label>
                         <input type="number" value={customSize.lebar_bahu} onChange={e => setCustomSize({...customSize, lebar_bahu: e.target.value})} className="w-full p-2.5 border rounded-lg text-sm" />
                       </div>
                    </div>
                 )}
                 
                 <div className="w-full md:w-32">
                   <label className="block text-xs font-semibold text-gray-500 mb-1">Jumlah</label>
                   <input type="number" min="1" value={itemQuantity} onChange={(e) => setItemQuantity(parseInt(e.target.value, 10))} className="w-full p-2.5 border border-gray-300 rounded-lg focus:ring-[#aa3bff]" />
                 </div>
                 
                 <button type="button" onClick={handleAddItem} className="w-full md:w-auto px-4 py-2.5 bg-[#111] hover:bg-gray-800 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-colors">
                   <Plus className="w-4 h-4" /> Tambah
                 </button>
               </div>
             </div>

             {/* Items List */}
             {items.length > 0 && (
               <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
                 <table className="w-full text-sm text-left">
                   <thead className="bg-gray-50 border-b text-xs uppercase text-gray-500">
                     <tr>
                       <th className="px-4 py-3">Tipe</th>
                       <th className="px-4 py-3">Detail Ukuran</th>
                       <th className="px-4 py-3 text-center">Jumlah</th>
                       <th className="px-4 py-3 text-center">Aksi</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-gray-100">
                     {items.map((item) => (
                       <tr key={item.key} className="hover:bg-gray-50">
                         <td className="px-4 py-3 font-medium text-gray-900">
                           {item.tipe_ukuran === 'standard' ? <span className="text-blue-600 bg-blue-50 px-2 py-1 rounded">Standar</span> : <span className="text-purple-600 bg-purple-50 px-2 py-1 rounded">Custom</span>}
                         </td>
                         <td className="px-4 py-3">
                           {item.tipe_ukuran === 'standard' ? (
                             <span className="font-bold text-lg">{item.ukuran}</span>
                           ) : (
                             <span className="text-xs text-gray-600">PB: {item.panjang_badan} | LD: {item.lebar_dada} | PL: {item.panjang_lengan} | LB: {item.lebar_bahu}</span>
                           )}
                         </td>
                         <td className="px-4 py-3 text-center font-bold text-gray-900">{item.kuantitas} pcs</td>
                         <td className="px-4 py-3 text-center">
                           <button type="button" onClick={() => handleRemoveItem(item.key)} className="text-red-500 hover:text-red-700 p-1 rounded-lg hover:bg-red-50 transition-colors">
                             <Trash2 className="w-5 h-5 mx-auto" />
                           </button>
                         </td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
                 <div className="bg-gray-50 px-4 py-3 border-t text-right flex justify-between items-center">
                    <span className="text-gray-500 font-medium text-sm">Total Kaos Terkumpul:</span>
                    <span className={`text-xl font-extrabold ${totalQuantity >= minKuantitas ? 'text-green-600' : 'text-red-500'}`}>{totalQuantity} pcs</span>
                 </div>
               </div>
             )}
          </div>

          <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200 space-y-4">
            <h3 className="text-lg font-bold text-gray-800">3. Kontak WhatsApp & Catatan Akhir</h3>
            
            {/* WhatsApp Contact Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4 text-emerald-600" /> Nomor WhatsApp Aktif (Untuk Notifikasi & Status)
                </span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Notifikasi WhatsApp Aktif
                </span>
              </label>
              <input 
                type="text" 
                value={phone} 
                onChange={(e) => setPhone(e.target.value)} 
                placeholder="Contoh: 08123456789 atau 628123456789" 
                className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-white font-mono font-semibold text-sm transition-all"
              />
              <p className="text-xs text-gray-500 mt-1">
                Rincian tagihan, rekening transfer, dan progres pengerjaan kaos akan dikirimkan langsung ke nomor WhatsApp ini.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Catatan Tambahan (Opsional)</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Tuliskan catatan tambahan jika ada permintaan khusus untuk produksi..." className="w-full p-3.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#aa3bff] resize-none shadow-sm text-sm" rows="2"></textarea>
            </div>
            
            <div className="bg-gradient-brand p-6 rounded-2xl shadow-lg flex justify-between items-center text-white mt-4">
               <div>
                 <span className="text-white/80 font-medium block text-sm">Estimasi Total Harga Pembayaran</span>
                 <span className="text-sm font-semibold">({totalQuantity} pcs x {rupiah(currentUnitPrice)})</span>
               </div>
               <span className="text-3xl font-extrabold">{rupiah(totalPrice)}</span>
            </div>
          </div>

          <div className="pt-4">
            <button 
              type="submit" 
              disabled={totalQuantity < minKuantitas || mengirim} 
              className={`w-full flex items-center justify-center gap-2 py-4 px-4 border border-transparent rounded-xl shadow-xl text-lg font-extrabold text-white transition-all ${
                totalQuantity >= minKuantitas && !mengirim
                  ? 'bg-gradient-brand hover-lift cursor-pointer shadow-[#aa3bff]/25' 
                  : 'bg-gray-400 cursor-not-allowed opacity-70'
              }`}
            >
              <CheckCircle className="w-5 h-5" /> {mengirim ? 'Membuat pesanan...' : 'Konfirmasi & Buat Pesanan'}
            </button>
            {totalQuantity < minKuantitas && (
              <p className="text-center text-red-500 font-medium mt-3 text-sm">Anda harus memesan minimal {minKuantitas} pcs. (Kurang {minKuantitas - totalQuantity} pcs lagi)</p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
