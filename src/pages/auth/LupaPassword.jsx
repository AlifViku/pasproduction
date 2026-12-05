import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Shirt } from 'lucide-react';
import { api } from '../../lib/api';

export default function LupaPassword() {
  const [email, setEmail] = useState('');
  const [pesan, setPesan] = useState('');
  const [error, setError] = useState('');
  const [memproses, setMemproses] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMemproses(true);
    try {
      const res = await api.post('/auth/lupa-password', { email });
      setPesan(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setMemproses(false);
    }
  };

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
            <h2 className="mt-2 text-3xl font-extrabold text-gray-900 tracking-tight">Lupa Password</h2>
            <p className="mt-2 text-sm text-gray-500">Masukkan email akunmu. Link untuk membuat password baru dikirim ke email itu.</p>
          </div>

          {pesan ? (
            <div className="space-y-6">
              <div className="text-sm font-medium bg-gray-50 border border-gray-200 p-4 rounded-lg text-gray-700">{pesan}</div>
              <Link to="/login" className="block text-center text-sm font-bold text-[#aa3bff] hover:text-[#9228e6]">Kembali ke halaman masuk</Link>
            </div>
          ) : (
            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              {error && <div className="text-red-600 text-sm font-medium bg-red-50 border border-red-100 p-3 rounded-lg" role="alert">{error}</div>}
              <div>
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                <input
                  id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  className="appearance-none block w-full px-4 py-3 border border-gray-200 placeholder-gray-400 text-gray-900 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#aa3bff]/20 focus:border-[#aa3bff] transition-all bg-gray-50 focus:bg-white sm:text-sm"
                  placeholder="anda@email.com"
                />
              </div>
              <button type="submit" disabled={memproses} className="w-full flex justify-center py-3.5 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-gradient-brand hover-lift shadow-lg shadow-[#aa3bff]/20 focus:outline-none disabled:opacity-60">
                {memproses ? 'Mengirim...' : 'Kirim Link Reset'}
              </button>
              <div className="text-center text-sm font-medium text-gray-600">
                Ingat passwordnya? <Link to="/login" className="font-bold text-[#aa3bff] hover:text-[#9228e6] ml-1">Masuk</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
