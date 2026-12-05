import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import KerangkaAkun from '../../components/layouts/KerangkaAkun';
import { Tombol, Isian, Pesan, kelasTautan } from '../../components/dasar';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [memproses, setMemproses] = useState(false);
  const login = useStore((state) => state.login);
  const navigate = useNavigate();
  const location = useLocation();
  // Pesan dari halaman lain, misalnya setelah password berhasil diganti.
  const pesanMasuk = location.state?.pesan;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMemproses(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setMemproses(false);
    }
  };

  return (
    <KerangkaAkun
      judul="Masuk ke akunmu"
      bawah={
        <>
          Belum punya akun?{' '}
          <Link to="/register" className={kelasTautan}>
            Daftar
          </Link>
        </>
      }
    >
      <form className="grid gap-5" onSubmit={handleSubmit}>
        {pesanMasuk && !error && <Pesan nada="sukses">{pesanMasuk}</Pesan>}
        {error && (
          <Pesan nada="bahaya" judul="Gagal masuk">
            {error}
          </Pesan>
        )}
        <Isian
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="nama@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          wajib
        />
        <div>
          <Isian
            label="Password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            wajib
          />
          <div className="mt-1 flex justify-end">
            <Link to="/lupa-password" className={`${kelasTautan} text-sm`}>
              Lupa password?
            </Link>
          </div>
        </div>
        <Tombol type="submit" penuh memuat={memproses} teksMemuat="Memeriksa...">
          Masuk
        </Tombol>
      </form>
    </KerangkaAkun>
  );
}
