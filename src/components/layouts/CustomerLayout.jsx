import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useState, useRef, useEffect, useId } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Logo, kelasTombol } from '../dasar';

const NAV_TAMU = [
  { nama: 'Harga', ke: '/#harga' },
  { nama: 'Cara pesan', ke: '/#cara-pesan' },
];
const NAV_CUSTOMER = [
  { nama: 'Dashboard', ke: '/dashboard' },
  { nama: 'Desain 3D', ke: '/design' },
  { nama: 'Pesan', ke: '/order' },
  { nama: 'Riwayat pesanan', ke: '/status' },
];
const NAV_ADMIN = [{ nama: 'Panel admin', ke: '/admin' }];

// Penanda halaman aktif: garis bawah tebal + huruf tebal, jadi tidak bergantung pada warna.
function kelasNav({ isActive }) {
  return `inline-flex min-h-11 items-center px-3 text-[15px] underline-offset-[10px] decoration-2 transition-colors duration-200 hover:underline ${
    isActive ? 'font-bold underline decoration-brand' : 'font-medium text-tinta-lembut hover:text-tinta'
  }`;
}

function TautanNav({ item, onClick, className }) {
  const kelas = className ?? kelasNav;
  // Link ke bagian landing (/#harga) bukan halaman tersendiri, jadi tidak diberi penanda aktif.
  if (item.ke.includes('#')) {
    return (
      <Link to={item.ke} onClick={onClick} className={kelas({ isActive: false })}>
        {item.nama}
      </Link>
    );
  }
  return (
    <NavLink to={item.ke} end onClick={onClick} className={kelas}>
      {item.nama}
    </NavLink>
  );
}

// Di landing, navbar menyatu dengan hero putih (tanpa garis) dan baru bergaris begitu halaman digulir.
function useTergulir(aktif) {
  const [tergulir, setTergulir] = useState(() => aktif && window.scrollY > 16);
  useEffect(() => {
    if (!aktif) return;
    const cek = () => setTergulir(window.scrollY > 16);
    cek();
    window.addEventListener('scroll', cek, { passive: true });
    return () => window.removeEventListener('scroll', cek);
  }, [aktif]);
  return aktif && tergulir;
}

function MenuAkun({ nama, onKeluar }) {
  const [buka, setBuka] = useState(false);
  const wadah = useRef(null);
  const tombol = useRef(null);
  const idPanel = useId();

  useEffect(() => {
    if (!buka) return;
    const klikLuar = (e) => {
      if (!wadah.current?.contains(e.target)) setBuka(false);
    };
    const tekanEsc = (e) => {
      if (e.key === 'Escape') {
        setBuka(false);
        tombol.current?.focus();
      }
    };
    document.addEventListener('mousedown', klikLuar);
    document.addEventListener('keydown', tekanEsc);
    return () => {
      document.removeEventListener('mousedown', klikLuar);
      document.removeEventListener('keydown', tekanEsc);
    };
  }, [buka]);

  return (
    <div className="relative" ref={wadah}>
      <button
        ref={tombol}
        type="button"
        aria-expanded={buka}
        aria-controls={idPanel}
        onClick={() => setBuka((b) => !b)}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-tombol border border-garis-kuat bg-permukaan px-3.5 text-[15px] font-semibold hover:border-tinta"
      >
        {nama}
        <ChevronDown className={`h-4 w-4 transition-transform duration-[120ms] ${buka ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {buka && (
        <div
          id={idPanel}
          className="absolute right-0 top-full z-50 mt-2 w-52 rounded-panel border border-garis bg-permukaan py-1.5 shadow-melayang"
        >
          <Link
            to="/profile"
            onClick={() => setBuka(false)}
            className="flex min-h-11 items-center px-4 text-[15px] hover:bg-latar hover:underline underline-offset-4"
          >
            Kelola profil
          </Link>
          <button
            type="button"
            onClick={onKeluar}
            className="flex min-h-11 w-full items-center px-4 text-left text-[15px] text-bahaya hover:bg-bahaya-latar hover:underline underline-offset-4"
          >
            Keluar
          </button>
        </div>
      )}
    </div>
  );
}

export default function CustomerLayout() {
  const currentUser = useStore((s) => s.currentUser);
  const logout = useStore((s) => s.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const [menuHp, setMenuHp] = useState(false);
  const tombolMenu = useRef(null);
  const idMenuHp = useId();

  // Menu HP ditutup setiap pindah halaman atau pindah bagian landing.
  const [lokasiTerakhir, setLokasiTerakhir] = useState(location.key);
  if (lokasiTerakhir !== location.key) {
    setLokasiTerakhir(location.key);
    setMenuHp(false);
  }

  useEffect(() => {
    if (!menuHp) return;
    const tekanEsc = (e) => {
      if (e.key === 'Escape') {
        setMenuHp(false);
        tombolMenu.current?.focus();
      }
    };
    document.addEventListener('keydown', tekanEsc);
    return () => document.removeEventListener('keydown', tekanEsc);
  }, [menuHp]);

  const keluar = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = currentUser?.role === 'admin' ? NAV_ADMIN : currentUser ? NAV_CUSTOMER : NAV_TAMU;
  const beranda = !currentUser ? '/' : currentUser.role === 'admin' ? '/admin' : '/dashboard';
  const namaDepan = currentUser?.nama?.split(' ')[0] ?? '';
  const sembunyikanNav = location.pathname === '/design';
  const diBeranda = location.pathname === '/';
  const tergulir = useTergulir(diBeranda);
  const transparan = diBeranda && !tergulir && !menuHp;

  return (
    <div className="flex min-h-screen flex-col bg-latar">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-tombol focus:bg-tinta focus:px-4 focus:py-2.5 focus:font-semibold focus:text-white"
      >
        Lewati ke konten
      </a>

      {!sembunyikanNav && (
        <header
          className={`${diBeranda ? 'fixed inset-x-0' : 'sticky'} top-0 z-40 border-b transition-[background-color,border-color] duration-200 ${
            transparan ? 'border-transparent bg-permukaan' : 'border-garis bg-latar/85 backdrop-blur-md'
          }`}
        >
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
            <Logo ke={beranda} />

            <nav aria-label="Navigasi utama" className="hidden md:block">
              <ul className="flex items-center gap-1">
                {navItems.map((item) => (
                  <li key={item.ke}>
                    <TautanNav item={item} />
                  </li>
                ))}
              </ul>
            </nav>

            <div className="hidden items-center gap-2 md:flex">
              {currentUser ? (
                <MenuAkun nama={namaDepan} onKeluar={keluar} />
              ) : (
                <>
                  <Link to="/login" className={kelasTombol({ varian: 'teks' })}>
                    Masuk
                  </Link>
                  <Link to="/register" className={kelasTombol({ varian: 'kedua' })}>
                    Daftar
                  </Link>
                </>
              )}
            </div>

            <button
              ref={tombolMenu}
              type="button"
              aria-expanded={menuHp}
              aria-controls={idMenuHp}
              onClick={() => setMenuHp((b) => !b)}
              className={`-mr-2 inline-flex min-h-11 items-center gap-2 rounded-tombol px-3 text-[15px] font-semibold md:hidden ${
                'hover:bg-garis/60'
              }`}
            >
              {menuHp ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
              Menu
            </button>
          </div>

          {menuHp && (
            <div id={idMenuHp} className="border-t border-garis bg-permukaan md:hidden">
              <nav aria-label="Navigasi utama" className="mx-auto max-w-6xl px-4 py-3">
                <ul className="divide-y divide-garis">
                  {navItems.map((item) => (
                    <li key={item.ke}>
                      <TautanNav
                        item={item}
                        className={({ isActive }) =>
                          `flex min-h-12 items-center text-base ${isActive ? 'font-bold underline decoration-2 underline-offset-4' : 'font-medium'}`
                        }
                      />
                    </li>
                  ))}
                  {currentUser ? (
                    <>
                      <li>
                        <Link to="/profile" className="flex min-h-12 items-center text-base font-medium">
                          Kelola profil
                        </Link>
                      </li>
                      <li>
                        <button type="button" onClick={keluar} className="flex min-h-12 w-full items-center text-left text-base font-medium text-bahaya">
                          Keluar dari akun {namaDepan}
                        </button>
                      </li>
                    </>
                  ) : (
                    <li className="flex gap-3 py-3">
                      <Link to="/login" className={kelasTombol({ varian: 'kedua', className: 'flex-1' })}>
                        Masuk
                      </Link>
                      <Link to="/register" className={kelasTombol({ className: 'flex-1' })}>
                        Daftar
                      </Link>
                    </li>
                  )}
                </ul>
              </nav>
            </div>
          )}
        </header>
      )}

      <main id="konten" className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-garis">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-8 text-sm text-tinta-lembut sm:px-8">
          <p>&copy; {new Date().getFullYear()} PAS Production. Konveksi kaos sablon.</p>
          {!currentUser && (
            <Link to="/login" className="inline-flex min-h-11 items-center font-semibold text-tinta hover:underline underline-offset-4">
              Sudah punya akun? Masuk
            </Link>
          )}
        </div>
      </footer>
    </div>
  );
}
