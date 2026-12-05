import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import KerangkaAkun from '../../components/layouts/KerangkaAkun';
import { Tombol, Isian, IsianPanjang, Pesan, kelasTautan } from '../../components/dasar';

const KOSONG = { nama: '', email: '', nomor_telepon: '', password: '', password_confirmation: '', alamat: '' };

export default function Register() {
  const [formData, setFormData] = useState(KOSONG);
  const [error, setError] = useState('');
  const [galatBidang, setGalatBidang] = useState({});
  const [memproses, setMemproses] = useState(false);
  const register = useStore((state) => state.register);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setGalatBidang({});
    setMemproses(true);
    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err) {
      const perBidang = Object.fromEntries(Object.entries(err.errors || {}).map(([k, v]) => [k, v[0]]));
      setGalatBidang(perBidang);
      setError(Object.keys(perBidang).length ? 'Ada isian yang perlu diperbaiki. Cek pesan di bawah tiap kolom.' : err.message);
    } finally {
      setMemproses(false);
    }
  };

  const ubah = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const atribut = (nama) => ({ name: nama, value: formData[nama], onChange: ubah, galat: galatBidang[nama] });

  return (
    <KerangkaAkun
      judul="Buat akun"
      lebar="max-w-xl"
      bawah={
        <>
          Sudah punya akun?{' '}
          <Link to="/login" className={kelasTautan}>
            Masuk
          </Link>
        </>
      }
    >
      <form className="grid gap-5 sm:grid-cols-2" onSubmit={handleSubmit}>
        {error && (
          <Pesan nada="bahaya" className="sm:col-span-2">
            {error}
          </Pesan>
        )}
        <Isian label="Nama lengkap" autoComplete="name" className="sm:col-span-2" wajib {...atribut('nama')} />
        <Isian label="Email" type="email" autoComplete="email" placeholder="nama@email.com" wajib {...atribut('email')} />
        <Isian
          label="Nomor WhatsApp"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="08xxxxxxxxxx"
          keterangan="Kabar pesanan dikirim ke nomor ini."
          wajib
          {...atribut('nomor_telepon')}
        />
        <Isian
          label="Password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          keterangan="Minimal 8 karakter."
          wajib
          {...atribut('password')}
        />
        <Isian label="Ulangi password" type="password" autoComplete="new-password" wajib {...atribut('password_confirmation')} />
        <IsianPanjang
          label="Alamat"
          autoComplete="street-address"
          rows={3}
          className="sm:col-span-2"
          wajib
          {...atribut('alamat')}
        />
        <Tombol type="submit" penuh memuat={memproses} teksMemuat="Membuat akun..." className="sm:col-span-2">
          Buat akun
        </Tombol>
      </form>
    </KerangkaAkun>
  );
}
