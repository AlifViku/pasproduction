import { useState } from 'react';
import { Edit2, Save, X, Trash2, Plus } from 'lucide-react';
import { api } from '../../lib/api';
import { rupiah, useMuat } from '../../lib/format';

const kosong = { produk_id: '', jenis_bahan: '', jenis_sablon: '', min_kuantitas: '', maks_kuantitas: '', harga_satuan: '' };

// Satu baris = satu tier harga untuk kombinasi produk + bahan + sablon. Kombinasi tanpa baris harga tidak muncul di form pesanan.
export default function AdminProducts() {
  const { data, galat, muatUlang } = useMuat(() => api.get('/admin/produk'));
  const products = data?.data || [];
  const rows = products.flatMap(p => p.harga.map(h => ({ ...h, produk: p })));

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(kosong);
  const [baru, setBaru] = useState(kosong);
  const [memproses, setMemproses] = useState(false);

  const startEdit = (row) => {
    setEditingId(row.id);
    setForm({ ...row, maks_kuantitas: row.maks_kuantitas ?? '' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(kosong);
  };

  const payload = (f) => ({
    produk_id: Number(f.produk_id),
    jenis_bahan: f.jenis_bahan.trim(),
    jenis_sablon: f.jenis_sablon.trim(),
    min_kuantitas: Number(f.min_kuantitas),
    maks_kuantitas: f.maks_kuantitas === '' ? null : Number(f.maks_kuantitas),
    harga_satuan: Number(f.harga_satuan),
  });

  const jalankan = async (aksi) => {
    setMemproses(true);
    try {
      await aksi();
      await muatUlang();
      return true;
    } catch (err) {
      alert(err.message);
      return false;
    } finally {
      setMemproses(false);
    }
  };

  const saveEdit = async () => {
    if (await jalankan(() => api.put(`/admin/harga/${editingId}`, payload(form)))) cancelEdit();
  };

  const handleTambah = async (e) => {
    e.preventDefault();
    if (await jalankan(() => api.post('/admin/harga', payload({ ...baru, produk_id: baru.produk_id || products[0]?.id })))) setBaru(kosong);
  };

  const handleHapus = (row) => {
    if (window.confirm(`Hapus harga ${row.jenis_bahan} + ${row.jenis_sablon} (${rentang(row)})?`)) {
      jalankan(() => api.delete(`/admin/harga/${row.id}`));
    }
  };

  const rentang = (h) => (h.maks_kuantitas ? `${h.min_kuantitas}–${h.maks_kuantitas} pcs` : `${h.min_kuantitas}+ pcs`);
  const input = "w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#aa3bff]/20 focus:border-[#aa3bff] text-gray-900 text-sm";
  const ubah = (setter, state) => (e) => setter({ ...state, [e.target.name]: e.target.value });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div>
        <h2 className="text-3xl font-extrabold text-gray-900 tracking-tight">Kelola Produk</h2>
        <p className="mt-2 text-gray-500 font-medium">Atur harga per bahan, sablon, dan jumlah pesanan. Tier dihitung dari total jumlah kaos dalam satu pesanan.</p>
        {galat && <p className="mt-2 text-sm text-red-600" role="alert">{galat}</p>}
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-5 font-extrabold tracking-wider">Produk</th>
                <th className="px-6 py-5 font-extrabold tracking-wider">Bahan</th>
                <th className="px-6 py-5 font-extrabold tracking-wider">Sablon</th>
                <th className="px-6 py-5 font-extrabold tracking-wider">Jumlah</th>
                <th className="px-6 py-5 font-extrabold tracking-wider">Harga / pcs</th>
                <th className="px-6 py-5 font-extrabold tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {rows.map(row => (
                editingId === row.id ? (
                  <tr key={row.id} className="bg-gray-50/50">
                    <td className="px-6 py-4">
                      <select name="produk_id" value={form.produk_id} onChange={ubah(setForm, form)} className={input} aria-label="Produk">
                        {products.map(p => <option key={p.id} value={p.id}>{p.nama_produk}</option>)}
                      </select>
                    </td>
                    <td className="px-6 py-4"><input name="jenis_bahan" value={form.jenis_bahan} onChange={ubah(setForm, form)} className={input} aria-label="Bahan" /></td>
                    <td className="px-6 py-4"><input name="jenis_sablon" value={form.jenis_sablon} onChange={ubah(setForm, form)} className={input} aria-label="Sablon" /></td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <input name="min_kuantitas" type="number" min="1" value={form.min_kuantitas} onChange={ubah(setForm, form)} className={`${input} w-20`} aria-label="Jumlah minimal" />
                        <span className="text-gray-400">–</span>
                        <input name="maks_kuantitas" type="number" min="1" value={form.maks_kuantitas} onChange={ubah(setForm, form)} className={`${input} w-20`} placeholder="∞" aria-label="Jumlah maksimal (kosongkan kalau tanpa batas)" />
                      </div>
                    </td>
                    <td className="px-6 py-4"><input name="harga_satuan" type="number" min="1000" value={form.harga_satuan} onChange={ubah(setForm, form)} className={`${input} w-32 font-bold`} aria-label="Harga per pcs" /></td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={saveEdit} disabled={memproses} aria-label="Simpan" className="p-2 text-emerald-600 bg-emerald-50 rounded-lg hover:bg-emerald-100 transition-colors disabled:opacity-60">
                          <Save className="h-4 w-4" />
                        </button>
                        <button onClick={cancelEdit} aria-label="Batal" className="p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  <tr key={row.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-5 font-semibold text-gray-700">{row.produk.nama_produk}</td>
                    <td className="px-6 py-5 font-medium text-gray-700">{row.jenis_bahan}</td>
                    <td className="px-6 py-5 font-medium text-gray-700">{row.jenis_sablon}</td>
                    <td className="px-6 py-5 font-medium text-gray-500">{rentang(row)}</td>
                    <td className="px-6 py-5 font-bold text-gray-900">{rupiah(row.harga_satuan)}</td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => startEdit(row)} aria-label={`Ubah harga ${row.jenis_bahan} ${rentang(row)}`} className="p-2 text-[#aa3bff] bg-[#aa3bff]/10 rounded-lg hover:bg-[#aa3bff]/20 transition-colors">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleHapus(row)} aria-label={`Hapus harga ${row.jenis_bahan} ${rentang(row)}`} className="p-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              ))}
              {data && rows.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-8 py-12 text-center text-gray-500 font-medium">Belum ada harga. Tambahkan di bawah supaya produk bisa dipesan.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleTambah} className="border-t border-gray-100 p-6 grid grid-cols-2 md:grid-cols-7 gap-3 items-end bg-gray-50/50">
          <div className="col-span-2 md:col-span-1">
            <label htmlFor="baru-produk" className="block text-xs font-semibold text-gray-500 mb-1">Produk</label>
            <select id="baru-produk" name="produk_id" value={baru.produk_id || products[0]?.id || ''} onChange={ubah(setBaru, baru)} className={input}>
              {products.map(p => <option key={p.id} value={p.id}>{p.nama_produk}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="baru-bahan" className="block text-xs font-semibold text-gray-500 mb-1">Bahan</label>
            <input id="baru-bahan" name="jenis_bahan" required value={baru.jenis_bahan} onChange={ubah(setBaru, baru)} className={input} />
          </div>
          <div>
            <label htmlFor="baru-sablon" className="block text-xs font-semibold text-gray-500 mb-1">Sablon</label>
            <input id="baru-sablon" name="jenis_sablon" required value={baru.jenis_sablon} onChange={ubah(setBaru, baru)} className={input} />
          </div>
          <div>
            <label htmlFor="baru-min" className="block text-xs font-semibold text-gray-500 mb-1">Jumlah min.</label>
            <input id="baru-min" name="min_kuantitas" type="number" min="1" required value={baru.min_kuantitas} onChange={ubah(setBaru, baru)} className={input} />
          </div>
          <div>
            <label htmlFor="baru-maks" className="block text-xs font-semibold text-gray-500 mb-1">Jumlah maks.</label>
            <input id="baru-maks" name="maks_kuantitas" type="number" min="1" value={baru.maks_kuantitas} onChange={ubah(setBaru, baru)} className={input} placeholder="Tanpa batas" />
          </div>
          <div>
            <label htmlFor="baru-harga" className="block text-xs font-semibold text-gray-500 mb-1">Harga / pcs</label>
            <input id="baru-harga" name="harga_satuan" type="number" min="1000" required value={baru.harga_satuan} onChange={ubah(setBaru, baru)} className={input} />
          </div>
          <button type="submit" disabled={memproses || products.length === 0} className="col-span-2 md:col-span-1 px-4 py-2 bg-[#111] hover:bg-gray-800 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-60">
            <Plus className="w-4 h-4" /> Tambah
          </button>
        </form>
      </div>
    </div>
  );
}
