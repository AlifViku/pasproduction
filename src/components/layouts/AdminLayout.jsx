import { useEffect, useId, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, Receipt, Settings, ShoppingBag, Tag, Wallet, X } from 'lucide-react';
import { useStore } from '../../store/useStore';
import { Logo } from '../dasar';

// Urutan mengikuti alur kerja admin: pesanan masuk, tagihan, produksi, lalu data pendukung.
const NAV = [
  { nama: 'Dashboard', ke: '/admin', end: true, Ikon: LayoutDashboard },
  { nama: 'Pesanan', ke: '/admin/orders', Ikon: ShoppingBag },
  { nama: 'Tagihan', ke: '/admin/payments', Ikon: Receipt },
  { nama: 'Keuangan', ke: '/admin/finances', Ikon: Wallet },
  { nama: 'Harga', ke: '/admin/products', Ikon: Tag },
  { nama: 'Pengaturan', ke: '/admin/settings', Ikon: Settings },
];

// Penanda aktif: latar tint + huruf tebal, jadi tidak bergantung pada warna saja.
function kelasNav({ isActive }) {
  return `flex min-h-11 items-center gap-3 rounded-tombol px-3 text-[15px] transition-colors duration-[120ms] ${
    isActive ? 'bg-brand-muda font-bold text-brand-tua' : 'font-medium text-tinta-lembut hover:bg-latar hover:text-tinta'
  }`;
}

function DaftarNav({ onPilih }) {
  return (
    <ul className="space-y-0.5">
      {NAV.map((item) => (
        <li key={item.ke}>
          <NavLink to={item.ke} end={item.end} onClick={onPilih} className={kelasNav}>
            <item.Ikon className="h-5 w-5 shrink-0" aria-hidden="true" />
            {item.nama}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

export default function AdminLayout() {
  const currentUser = useStore((s) => s.currentUser);
  const logout = useStore((s) => s.logout);
  const navigate = useNavigate();
  const location = useLocation();
  const [menuHp, setMenuHp] = useState(false);
  const tombolMenu = useRef(null);
  const idMenu = useId();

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

  const akun = (
    <div className="border-t border-garis pt-4">
      <p className="truncate px-3 text-sm font-semibold">{currentUser?.nama}</p>
      <p className="truncate px-3 text-sm text-tinta-lembut">Admin</p>
      <button
        type="button"
        onClick={keluar}
        className="mt-2 flex min-h-11 w-full items-center gap-3 rounded-tombol px-3 text-left text-[15px] font-medium text-bahaya hover:bg-bahaya-latar hover:underline underline-offset-4"
      >
        <LogOut className="h-5 w-5 shrink-0" aria-hidden="true" />
        Keluar
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-latar lg:flex">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-tombol focus:bg-tinta focus:px-4 focus:py-2.5 focus:font-semibold focus:text-white"
      >
        Lewati ke konten
      </a>

      {/* Desktop: sidebar tetap di kiri. */}
      <aside className="hidden print:!hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-garis lg:bg-permukaan lg:px-3 lg:py-4">
        <Logo ke="/admin" tinggi="h-16" className="px-2" />
        <nav aria-label="Navigasi admin" className="mt-6 flex-1 overflow-y-auto">
          <DaftarNav />
        </nav>
        {akun}
      </aside>

      {/* HP dan tablet: bar atas + menu lipat. */}
      <header className="sticky top-0 z-40 border-b border-garis bg-permukaan print:!hidden lg:hidden">
        <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-8">
          <Logo ke="/admin" />
          <button
            ref={tombolMenu}
            type="button"
            aria-expanded={menuHp}
            aria-controls={idMenu}
            onClick={() => setMenuHp((b) => !b)}
            className="-mr-2 inline-flex min-h-11 items-center gap-2 rounded-tombol px-3 text-[15px] font-semibold hover:bg-latar"
          >
            {menuHp ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            Menu
          </button>
        </div>
        {menuHp && (
          <div id={idMenu} className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-garis px-4 py-3 sm:px-8">
            <nav aria-label="Navigasi admin" className="pb-3">
              <DaftarNav onPilih={() => setMenuHp(false)} />
            </nav>
            {akun}
          </div>
        )}
      </header>

      <main id="konten" className="min-w-0 flex-1">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
