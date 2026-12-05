import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Shirt } from 'lucide-react';
import { api } from '../../lib/api';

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
      alert(res.message);
      navigate('/login');
    } catch (err) {
      setError(err.message);
    } finally {
      setMemproses(false);
    }
  };

  const kelasInput = "appearance-none block w-full px-4 py-3 border border-gray-200 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#aa3bff]/20 focus:border-[#aa3bff] transition-all bg-gray-50 focus:bg-white sm:text-sm";

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-1/2 bg-gradient-brand text-white p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3 font-extrabold text-3xl tracking-tight">
             <Shirt className="h-8 w-8" />
             <span>PAS<span className="opacity-80">Production</span></span>
          </Link>
        </div>
        <div className="relative z-10 text-sm opacity-60">© 2026 PAS Production</div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8 bg-white p-10 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100">
          <div>
            <h2 className="mt-2 text-3xl font-extrabold text-gray-900 tracking-tight">Buat Password Baru</h2>
            {email && <p className="mt-2 text-sm text-gray-500">Untuk akun {email}</p>}
          </div>

          {!token || !email ? (
            <div className="space-y-6">
              <div className="text-red-600 text-sm font-medium bg-red-50 border border-red-100 p-3 rounded-lg">
                Link reset ini tidak lengkap. Buka lagi link dari email, atau minta link baru.
              </div>
              <Link to="/lupa-password" className="block text-center text-sm font-bold text-[#aa3bff] hover:text-[#9228e6]">Minta link baru</Link>
            </div>
          ) : (
            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              {error && <div className="text-red-600 text-sm font-medium bg-red-50 border border-red-100 p-3 rounded-lg" role="alert">{error}</div>}
              <div className="space-y-5">
                <div>
                  <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-1">Password Baru</label>
                  <input id="password" type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} className={kelasInput} placeholder="Minimal 8 karakter" />
                </div>
                <div>
                  <label htmlFor="konfirmasi" className="block text-sm font-semibold text-gray-700 mb-1">Ulangi Password Baru</label>
                  <input id="konfirmasi" type="password" required value={konfirmasi} onChange={e => setKonfirmasi(e.target.value)} className={kelasInput} placeholder="••••••••" />
                </div>
              </div>
              <button type="submit" disabled={memproses} className="w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-gradient-brand hover-lift shadow-lg shadow-[#aa3bff]/20 focus:outline-none disabled:opacity-60">
                {memproses ? 'Menyimpan...' : 'Simpan Password Baru'}
              </button>
              {error && (
                <div className="text-center text-sm font-medium text-gray-600">
                  Link kedaluwarsa? <Link to="/lupa-password" className="font-bold text-[#aa3bff] hover:text-[#9228e6] ml-1">Minta link baru</Link>
                </div>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
