import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import KerangkaAkun from '../../components/layouts/KerangkaAkun';
import { Tombol, Isian, Pesan, TautanTombol, kelasTautan } from '../../components/dasar';

export default function LupaPassword() {
  const [nomor, setNomor] = useState('');
  const [pesan, setPesan] = useState('');
  const [error, setError] = useState('');
  const [memproses, setMemproses] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMemproses(true);
    try {
      const res = await api.post('/auth/lupa-password', { nomor_telepon: nomor });
      setPesan(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setMemproses(false);
    }
  };

  return (
    <KerangkaAkun
      judul="Lupa password"
      keterangan="Link untuk membuat password baru dikirim ke WhatsApp yang kamu pakai saat daftar."
      bawah={
        pesan ? null : (
          <>
            Ingat passwordnya?{' '}
            <Link to="/login" className={kelasTautan}>
              Masuk
            </Link>
          </>
        )
      }
    >
      {pesan ? (
        <div className="grid gap-5">
          <Pesan nada="sukses" judul="Cek WhatsApp-mu">
            {pesan}
          </Pesan>
          <TautanTombol to="/login" varian="kedua" penuh>
            Kembali ke halaman masuk
          </TautanTombol>
        </div>
      ) : (
        <form className="grid gap-5" onSubmit={handleSubmit}>
          {error && <Pesan nada="bahaya">{error}</Pesan>}
          <Isian
            label="Nomor WhatsApp"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="08xxxxxxxxxx"
            value={nomor}
            onChange={(e) => setNomor(e.target.value)}
            wajib
          />
          <Tombol type="submit" penuh memuat={memproses} teksMemuat="Mengirim...">
            Kirim link reset
          </Tombol>
        </form>
      )}
    </KerangkaAkun>
  );
}
