// Font untuk teks di kaos. Semua dibundel lokal lewat @fontsource; file font baru diunduh browser
// saat pertama dipakai (lihat muatFont), jadi halaman lain tidak ikut berat.
import '@fontsource/anton/400.css';
import '@fontsource/archivo-black/400.css';
import '@fontsource/bangers/400.css';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/black-ops-one/400.css';
import '@fontsource/caveat/700.css';
import '@fontsource/dancing-script/700.css';
import '@fontsource/lobster/400.css';
import '@fontsource/montserrat/900.css';
import '@fontsource/oswald/700.css';
import '@fontsource/pacifico/400.css';
import '@fontsource/permanent-marker/400.css';
import '@fontsource/playfair-display/900.css';
import '@fontsource/poppins/700.css';
import '@fontsource/press-start-2p/400.css';
import '@fontsource/righteous/400.css';
import '@fontsource/rubik-mono-one/400.css';
import '@fontsource/special-elite/400.css';

// kelompok dipakai untuk <optgroup> supaya daftar panjang tetap gampang dipindai.
export const DAFTAR_FONT = [
  { id: 'jakarta', nama: 'Plus Jakarta Sans', family: 'Plus Jakarta Sans Variable', berat: 800, kelompok: 'Tegas' },
  { id: 'poppins', nama: 'Poppins', family: 'Poppins', berat: 700, kelompok: 'Tegas' },
  { id: 'montserrat', nama: 'Montserrat Black', family: 'Montserrat', berat: 900, kelompok: 'Tegas' },
  { id: 'archivo', nama: 'Archivo Black', family: 'Archivo Black', berat: 400, kelompok: 'Tegas' },
  { id: 'anton', nama: 'Anton', family: 'Anton', berat: 400, kelompok: 'Tegas' },
  { id: 'bebas', nama: 'Bebas Neue', family: 'Bebas Neue', berat: 400, kelompok: 'Tegas' },
  { id: 'oswald', nama: 'Oswald', family: 'Oswald', berat: 700, kelompok: 'Tegas' },
  { id: 'rubik-mono', nama: 'Rubik Mono One', family: 'Rubik Mono One', berat: 400, kelompok: 'Tegas' },
  { id: 'playfair', nama: 'Playfair Display', family: 'Playfair Display', berat: 900, kelompok: 'Klasik' },
  { id: 'special-elite', nama: 'Special Elite (mesin ketik)', family: 'Special Elite', berat: 400, kelompok: 'Klasik' },
  { id: 'black-ops', nama: 'Black Ops One (stensil)', family: 'Black Ops One', berat: 400, kelompok: 'Klasik' },
  { id: 'pacifico', nama: 'Pacifico', family: 'Pacifico', berat: 400, kelompok: 'Tulisan tangan' },
  { id: 'lobster', nama: 'Lobster', family: 'Lobster', berat: 400, kelompok: 'Tulisan tangan' },
  { id: 'dancing', nama: 'Dancing Script', family: 'Dancing Script', berat: 700, kelompok: 'Tulisan tangan' },
  { id: 'caveat', nama: 'Caveat', family: 'Caveat', berat: 700, kelompok: 'Tulisan tangan' },
  { id: 'marker', nama: 'Permanent Marker', family: 'Permanent Marker', berat: 400, kelompok: 'Tulisan tangan' },
  { id: 'bangers', nama: 'Bangers (komik)', family: 'Bangers', berat: 400, kelompok: 'Unik' },
  { id: 'righteous', nama: 'Righteous', family: 'Righteous', berat: 400, kelompok: 'Unik' },
  { id: 'press-start', nama: 'Press Start 2P (piksel)', family: 'Press Start 2P', berat: 400, kelompok: 'Unik' },
];

export const KELOMPOK_FONT = [...new Set(DAFTAR_FONT.map((f) => f.kelompok))];

// Desain lama menyimpan nama font generik (sans-serif, serif, ...). Dipetakan ke font terdekat.
const FONT_LAMA = { 'sans-serif': 'jakarta', 'system-ui': 'jakarta', serif: 'playfair', monospace: 'special-elite', cursive: 'pacifico' };

export function cariFont(id) {
  return DAFTAR_FONT.find((f) => f.id === (FONT_LAMA[id] ?? id)) ?? DAFTAR_FONT[0];
}

export const cssFont = (font, ukuranPx) => `${font.berat} ${ukuranPx}px "${font.family}"`;

// Canvas tidak menunggu font sendiri, jadi font dimuat dulu sebelum teks digambar.
export function muatFont(font) {
  if (typeof document === 'undefined' || !document.fonts) return Promise.resolve();
  return document.fonts.load(cssFont(font, 64)).catch(() => {});
}
