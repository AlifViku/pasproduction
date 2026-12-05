import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../../lib/api';
import KerangkaAkun from '../../components/layouts/KerangkaAkun';
import { Tombol, Isian, Pesan, TautanTombol, kelasTautan } from '../../components/dasar';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token') || '';
  const email = params.get('email') || '';
  const [password, setPassword] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [error, setError] = useState('');
  const [memproses, setMemproses] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMemproses(true);
    try {
      const res = await api.post('/auth/reset-password', { token, email, password, password_confirmation: konfirmasi });
      navigate('/login', { state: { pesan: res.message } });
    } catch (err) {
      setError(err.message);
    } finally {
      setMemproses(false);
    }
  };

  const linkLengkap = token && email;

  return (
    <KerangkaAkun
      judul="Buat password baru"
      keterangan={email ? `Untuk akun ${email}` : undefined}
      bawah={
        linkLengkap && error ? (
          <>
            Link-nya kedaluwarsa?{' '}
            <Link to="/lupa-password" className={kelasTautan}>
              Minta link baru
            </Link>
          </>
        ) : null
      }
    >
      {!linkLengkap ? (
        <div className="grid gap-5">
          <Pesan nada="bahaya" judul="Link reset tidak lengkap">
            Buka lagi link dari email, atau minta link baru.
          </Pesan>
          <TautanTombol to="/lupa-password" varian="kedua" penuh>
            Minta link baru
          </TautanTombol>
        </div>
      ) : (
        <form className="grid gap-5" onSubmit={handleSubmit}>
          {error && <Pesan nada="bahaya">{error}</Pesan>}
          <Isian
            label="Password baru"
            type="password"
            autoComplete="new-password"
            minLength={8}
            keterangan="Minimal 8 karakter."
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            wajib
          />
          <Isian
            label="Ulangi password baru"
            type="password"
            autoComplete="new-password"
            value={konfirmasi}
            onChange={(e) => setKonfirmasi(e.target.value)}
            wajib
          />
          <Tombol type="submit" penuh memuat={memproses} teksMemuat="Menyimpan...">
            Simpan password baru
          </Tombol>
        </form>
      )}
    </KerangkaAkun>
  );
}
