import { useState } from 'react';
import { useStore } from '../../store/useStore';
import { api } from '../../lib/api';
import { Panel, Isian, IsianPanjang, Tombol, Pesan } from '../../components/dasar';

const SANDI_KOSONG = { password_lama: '', password: '', password_confirmation: '' };

// Profil dan password memakai endpoint terpisah di backend, jadi formnya juga dipisah.
function FormProfil({ user, onTersimpan }) {
  const [isian, setIsian] = useState({
    nama: user.nama || '',
    nomor_telepon: user.nomor_telepon || '',
    alamat: user.alamat || '',
  });
  const [memproses, setMemproses] = useState(false);
  const [hasil, setHasil] = useState(null);

  const ubah = (e) => setIsian({ ...isian, [e.target.name]: e.target.value });

  const simpan = async (e) => {
    e.preventDefault();
    setMemproses(true);
    setHasil(null);
    try {
      const res = await api.put('/profil', isian);
      onTersimpan(res.data);
      setHasil({ nada: 'sukses', teks: 'Profil tersimpan.' });
    } catch (err) {
      setHasil({ nada: 'bahaya', teks: err.message });
    } finally {
      setMemproses(false);
    }
  };

  return (
    <Panel judul="Data diri">
      <form onSubmit={simpan} className="grid gap-5 sm:grid-cols-2">
        <Isian label="Nama lengkap" name="nama" wajib value={isian.nama} onChange={ubah} autoComplete="name" />
        <Isian label="Email" type="email" value={user.email} disabled keterangan="Email tidak bisa diubah." />
        <Isian
          label="Nomor WhatsApp"
          name="nomor_telepon"
          type="tel"
          wajib
          value={isian.nomor_telepon}
          onChange={ubah}
          autoComplete="tel"
          keterangan="Kabar pesanan dikirim ke nomor ini."
        />
        <IsianPanjang label="Alamat pengiriman" name="alamat" rows={3} value={isian.alamat} onChange={ubah} autoComplete="street-address" className="sm:col-span-2" />
        {hasil && (
          <Pesan nada={hasil.nada} className="sm:col-span-2">
            {hasil.teks}
          </Pesan>
        )}
        <div className="sm:col-span-2 flex justify-end">
          <Tombol type="submit" memuat={memproses} teksMemuat="Menyimpan...">
            Simpan profil
          </Tombol>
        </div>
      </form>
    </Panel>
  );
}

function FormSandi() {
  const [sandi, setSandi] = useState(SANDI_KOSONG);
  const [memproses, setMemproses] = useState(false);
  const [hasil, setHasil] = useState(null);

  const ubah = (e) => setSandi({ ...sandi, [e.target.name]: e.target.value });

  const simpan = async (e) => {
    e.preventDefault();
    setMemproses(true);
    setHasil(null);
    try {
      await api.put('/profil/password', sandi);
      setSandi(SANDI_KOSONG);
      setHasil({ nada: 'sukses', teks: 'Password diganti.' });
    } catch (err) {
      setHasil({ nada: 'bahaya', teks: err.message });
    } finally {
      setMemproses(false);
    }
  };

  return (
    <Panel judul="Ganti password">
      <form onSubmit={simpan} className="grid gap-5 sm:grid-cols-2">
        <Isian
          label="Password lama"
          name="password_lama"
          type="password"
          wajib
          value={sandi.password_lama}
          onChange={ubah}
          autoComplete="current-password"
          className="sm:col-span-2 sm:max-w-[calc(50%-0.625rem)]"
        />
        <Isian
          label="Password baru"
          name="password"
          type="password"
          wajib
          minLength={8}
          value={sandi.password}
          onChange={ubah}
          autoComplete="new-password"
          keterangan="Minimal 8 karakter."
        />
        <Isian
          label="Ulangi password baru"
          name="password_confirmation"
          type="password"
          wajib
          value={sandi.password_confirmation}
          onChange={ubah}
          autoComplete="new-password"
        />
        {hasil && (
          <Pesan nada={hasil.nada} className="sm:col-span-2">
            {hasil.teks}
          </Pesan>
        )}
        <div className="sm:col-span-2 flex justify-end">
          <Tombol type="submit" varian="kedua" memuat={memproses} teksMemuat="Menyimpan...">
            Ganti password
          </Tombol>
        </div>
      </form>
    </Panel>
  );
}

export default function Profile() {
  const currentUser = useStore((s) => s.currentUser);
  const perbaruiUser = useStore((s) => s.perbaruiUser);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-8 lg:py-14">
      <h1 className="text-3xl font-extrabold sm:text-4xl">Profil</h1>
      <div className="mt-8 space-y-6">
        <FormProfil user={currentUser} onTersimpan={perbaruiUser} />
        <FormSandi />
      </div>
    </div>
  );
}
