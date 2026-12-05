// Tabel ukuran badan per size (cm), sama dengan gambar di public/panduan-ukuran-lengan-*.svg.
// Kalau angka di gambar panduan diganti, ganti juga di sini.
export const TABEL_UKURAN = {
  short: {
    XS: { LD: 42, LB: 33, PB: 62, PL: 20, LL: 16 },
    S: { LD: 45, LB: 36, PB: 65, PL: 21, LL: 17 },
    M: { LD: 48, LB: 40, PB: 68, PL: 22, LL: 18 },
    L: { LD: 51, LB: 41, PB: 71, PL: 23, LL: 19 },
    XL: { LD: 54, LB: 45, PB: 74, PL: 24, LL: 19 },
    XXL: { LD: 57, LB: 47, PB: 76, PL: 25, LL: 20 },
    '3XL': { LD: 60, LB: 51, PB: 78, PL: 26, LL: 21 },
    '4XL': { LD: 63, LB: 53, PB: 80, PL: 27, LL: 21 },
  },
  long: {
    XS: { LD: 42, LB: 33, PB: 62, PL: 57.5 },
    S: { LD: 45, LB: 36, PB: 65, PL: 59.5 },
    M: { LD: 48, LB: 40, PB: 68, PL: 61.5 },
    L: { LD: 51, LB: 41, PB: 71, PL: 63.5 },
    XL: { LD: 54, LB: 45, PB: 74, PL: 65.5 },
    XXL: { LD: 57, LB: 47, PB: 76, PL: 66.5 },
    '3XL': { LD: 60, LB: 51, PB: 78, PL: 67.5 },
    '4XL': { LD: 63, LB: 53, PB: 80, PL: 68.5 },
  },
};

export const NAMA_UKUR = {
  LD: 'Lebar dada',
  LB: 'Lebar bahu',
  PB: 'Panjang badan',
  PL: 'Panjang lengan',
  LL: 'Lebar lengan',
};

export const ukuranBadan = (lengan, size) => TABEL_UKURAN[lengan === 'long' ? 'long' : 'short'][size] ?? null;

export const gambarPanduan = (lengan) => (lengan === 'long' ? '/panduan-ukuran-lengan-panjang.svg' : '/panduan-ukuran-lengan-pendek.svg');

export const namaLengan = (lengan) => (lengan === 'long' ? 'lengan panjang' : 'lengan pendek');

// Angka Indonesia: 57.5 jadi "57,5".
export const cm = (n) => String(n).replace('.', ',');

// Ringkasan satu baris, mis. "LD 51 · LB 41 · PB 71 · PL 23 cm".
export function ringkasUkuran(lengan, size) {
  const u = ukuranBadan(lengan, size);
  if (!u) return null;
  return `${Object.entries(u)
    .map(([k, v]) => `${k} ${cm(v)}`)
    .join(' · ')} cm`;
}

// LD, LB, PB, PL satu baris ukuran pesanan: standar dari tabel, custom dari angka yang diisi pelanggan.
export function ukurDetail(d, lengan) {
  if (!d) return null;
  if (d.tipe_ukuran === 'custom') {
    return { LD: d.lebar_dada, LB: d.lebar_bahu, PB: d.panjang_badan, PL: d.panjang_lengan };
  }
  const u = ukuranBadan(lengan, d.ukuran);
  return u ? { LD: u.LD, LB: u.LB, PB: u.PB, PL: u.PL } : null;
}
