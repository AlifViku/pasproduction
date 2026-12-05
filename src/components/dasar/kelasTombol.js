const DASAR =
  'inline-flex items-center justify-center gap-2 rounded-tombol font-semibold ' +
  'transition-[background-color,border-color,color,box-shadow] duration-[120ms] select-none ' +
  'underline-offset-4 decoration-2 ' +
  'active:translate-y-px disabled:opacity-45 disabled:active:translate-y-0 aria-disabled:opacity-45';

const UKURAN = {
  normal: { tinggi: 'min-h-11 text-[15px]', padding: 'px-5' },
  besar: { tinggi: 'min-h-13 text-base', padding: 'px-7' },
};

// Hover tidak cuma ganti warna: tombol penuh memunculkan garis bawah, tombol bergaris menebal bingkainya.
const VARIAN = {
  utama: 'bg-brand text-white hover:bg-brand-tua hover:underline disabled:hover:bg-brand disabled:hover:no-underline',
  terang: 'bg-white text-brand-tua hover:bg-brand-muda hover:underline disabled:hover:bg-white disabled:hover:no-underline',
  kedua:
    'bg-permukaan text-brand-tua border border-brand-tua hover:bg-brand-muda hover:shadow-[inset_0_0_0_1px_var(--color-brand-tua)] disabled:hover:bg-permukaan disabled:hover:shadow-none',
  garisTerang: 'text-white border border-white/60 hover:border-white hover:bg-white/10 hover:underline',
  teksTerang: 'text-white hover:underline',
  teks: 'text-brand-tua hover:underline disabled:hover:no-underline',
  bahaya:
    'bg-permukaan text-bahaya border border-bahaya hover:bg-bahaya-latar hover:shadow-[inset_0_0_0_1px_var(--color-bahaya)] disabled:hover:bg-permukaan disabled:hover:shadow-none',
};

// Tautan teks di tengah kalimat ("Belum punya akun? Daftar"). Bergaris bawah sejak awal, menebal saat hover.
export const kelasTautan =
  'inline-flex min-h-11 items-center px-1 font-semibold text-brand-tua underline decoration-1 underline-offset-4 hover:decoration-2';

export function kelasTombol({ varian = 'utama', ukuran = 'normal', penuh = false, className = '' } = {}) {
  const u = UKURAN[ukuran];
  const padding = varian === 'teks' || varian === 'teksTerang' ? 'px-2' : u.padding;
  return [DASAR, u.tinggi, padding, VARIAN[varian], penuh ? 'w-full' : '', className].filter(Boolean).join(' ');
}
