import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { api } from '../../lib/api';

export default function Profile() {
  const currentUser = useStore(state => state.currentUser);
  const perbaruiUser = useStore(state => state.perbaruiUser);

  const [formData, setFormData] = useState({
    nama: currentUser?.nama || '',
    nomor_telepon: currentUser?.nomor_telepon || '',
    alamat: currentUser?.alamat || '',
  });
  const [sandi, setSandi] = useState({ password_lama: '', password: '', password_confirmation: '' });
  const [memproses, setMemproses] = useState(false);

  // Password hanya dikirim kalau diisi; profil dan password memakai endpoint terpisah di backend.
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMemproses(true);
    try {
      const res = await api.put('/profil', formData);
      perbaruiUser(res.data);
      if (sandi.password) {
        await api.put('/profil/password', sandi);
        setSandi({ password_lama: '', password: '', password_confirmation: '' });
      }
      alert(sandi.password ? 'Profil dan password berhasil diperbarui.' : 'Profil berhasil diperbarui.');
    } catch (err) {
      alert(err.message);
    } finally {
      setMemproses(false);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleSandi = (e) => setSandi({ ...sandi, [e.target.name]: e.target.value });

  if (!currentUser) return <div className="p-8">Harap login terlebih dahulu.</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Kelola Profil</h2>
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
              <input type="text" name="nama" required value={formData.nama} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#aa3bff] focus:border-[#aa3bff] sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Email (Tidak bisa diubah)</label>
              <input type="email" value={currentUser.email} disabled className="mt-1 block w-full px-3 py-2 border border-gray-200 bg-gray-50 rounded-md sm:text-sm text-gray-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">No. WhatsApp</label>
              <input type="text" name="nomor_telepon" required value={formData.nomor_telepon} onChange={handleChange} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#aa3bff] focus:border-[#aa3bff] sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Password Lama</label>
              <input type="password" name="password_lama" value={sandi.password_lama} onChange={handleSandi} required={!!sandi.password} autoComplete="current-password" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#aa3bff] focus:border-[#aa3bff] sm:text-sm" placeholder="Isi kalau mau ganti password" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Password Baru</label>
              <input type="password" name="password" value={sandi.password} onChange={handleSandi} minLength={8} autoComplete="new-password" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#aa3bff] focus:border-[#aa3bff] sm:text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Ulangi Password Baru</label>
              <input type="password" name="password_confirmation" value={sandi.password_confirmation} onChange={handleSandi} required={!!sandi.password} autoComplete="new-password" className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#aa3bff] focus:border-[#aa3bff] sm:text-sm" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700">Alamat Pengiriman</label>
              <textarea name="alamat" value={formData.alamat} onChange={handleChange} rows={3} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-[#aa3bff] focus:border-[#aa3bff] sm:text-sm" />
            </div>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={memproses} className="py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-[#aa3bff] hover:bg-[#9228e6] disabled:opacity-60">
              {memproses ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
