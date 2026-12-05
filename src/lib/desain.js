import * as THREE from 'three';
import { urlAset } from './api';

// Model desain di editor (versi 2):
// {
//   lengan: 'short' | 'long',
//   warna: '#rrggbb',                                   -> kolom warna_dasar
//   gradien: null | { warna2, arah },                   -> konfigurasi.gradien
//   motif: null | { url, skala, sudut },                -> file pola_depan (+ konfigurasi.motif)
//   lapisan: [teks | gambar]                            -> konfigurasi.lapisan
// }
// Lapisan teks:   { id, jenis: 'teks', teks, font, warna, skala, sudut, pos, rot }
// Lapisan gambar: { id, jenis: 'gambar', slot, url, asli, skala, sudut, flipX, pos, rot }
// Gambar disimpan di salah satu kolom file desain_3d (slot), jadi maksimal tiga gambar.

export const SLOT_GAMBAR = ['file_logo', 'desain_penuh_depan', 'desain_penuh_belakang'];
export const MAKS_GAMBAR = SLOT_GAMBAR.length;
const VERSI = 2;

// Posisi awal lapisan baru: tengah dada (depan) atau tengah punggung (belakang).
export const POSISI_AWAL = {
  front: { pos: [0, 0.06, 0.12], rot: [0, 0, 0] },
  back: { pos: [0, 0.06, -0.11], rot: [0, Math.PI, 0] },
};

let urutan = 0;
export const idBaru = () => `l${Date.now().toString(36)}${(urutan++).toString(36)}`;

export function desainKosong(lengan = 'short') {
  return { lengan, warna: '#ffffff', gradien: null, motif: null, lapisan: [] };
}

export function lapisanTeks(sisi = 'front') {
  return { id: idBaru(), jenis: 'teks', teks: 'Teks baru', font: 'jakarta', warna: '#111111', skala: 0.09, sudut: 0, ...POSISI_AWAL[sisi] };
}

export function lapisanGambar(url, slot, sisi = 'front') {
  return { id: idBaru(), jenis: 'gambar', slot, url, asli: url, skala: 0.16, sudut: 0, flipX: false, ...POSISI_AWAL[sisi] };
}

export const slotKosong = (lapisan) => SLOT_GAMBAR.find((s) => !lapisan.some((l) => l.jenis === 'gambar' && l.slot === s));

// Sisi lapisan ditentukan dari posisinya: z negatif berarti di punggung.
export const sisiLapisan = (l) => (l.pos[2] < 0 ? 'back' : 'front');

// Editor lama menyimpan rotasi yang sumbu +Z-nya menghadap ke dalam kaos, sehingga tampil tercermin.
// Rotasi diputar menghadap keluar; `cermin` menandai kalau tampilan lamanya memang tercermin.
function arahkanKeluar(pos, rot) {
  const z = new THREE.Vector3(0, 0, 1).applyEuler(new THREE.Euler(...rot));
  const keluar = pos[2] < 0 ? -1 : 1;
  if (z.z * keluar >= 0) return { rot, cermin: false };
  const bantu = new THREE.Object3D();
  bantu.position.set(...pos);
  bantu.lookAt(new THREE.Vector3(...pos).sub(z));
  return { rot: [bantu.rotation.x, bantu.rotation.y, bantu.rotation.z], cermin: true };
}

// Desain yang disimpan sebelum versi 2 punya satu logo, satu teks, desain penuh depan/belakang, dan pola.
function dariFormatLama(d, k) {
  const lapisan = [];
  if (d.file_logo) {
    const pos = d.posisi_decal || [-0.08, 0.08, 0.12];
    const { rot, cermin } = arahkanKeluar(pos, k.decalRot || [0, 0, 0]);
    lapisan.push({
      id: idBaru(), jenis: 'gambar', slot: 'file_logo', url: urlAset(d.file_logo), asli: urlAset(d.file_logo),
      skala: Number(d.skala_logo) || 0.12, sudut: Number(d.rotasi_decal) || 0, flipX: !!k.logoFlipX !== cermin,
      pos, rot,
    });
  }
  for (const [slot, sisi, kunci] of [['desain_penuh_depan', 'front', 'Front'], ['desain_penuh_belakang', 'back', 'Back']]) {
    if (!d[slot]) continue;
    const pos = sisi === 'front' ? [0, 0.02, 0.15] : [0, 0.02, -0.15];
    lapisan.push({
      id: idBaru(), jenis: 'gambar', slot, url: urlAset(d[slot]), asli: urlAset(d[slot]),
      skala: Number(k[`fullDesign${kunci}Scale`]) || 0.38, sudut: 0, flipX: !!k[`fullDesign${kunci}FlipX`],
      pos, rot: POSISI_AWAL[sisi].rot,
    });
  }
  if (d.teks_kustom) {
    const pos = k.textPos || [0.08, 0.08, 0.12];
    lapisan.push({
      id: idBaru(), jenis: 'teks', teks: d.teks_kustom, font: k.textFont || 'jakarta', warna: d.warna_teks || '#ffffff',
      skala: (Number(k.textScale) || 0.2) * 0.45, sudut: Number(k.textRotation) || 0,
      pos, rot: arahkanKeluar(pos, k.textRot || [0, 0, 0]).rot,
    });
  }
  const pola = d.pola_depan || d.pola_belakang;
  const motif = pola
    ? { url: urlAset(pola), skala: Number(k.patternFrontScale) || 1, sudut: Number(k.patternFrontRotation) || 0 }
    : null;
  return { lapisan, motif };
}

// Dari respons API (DesainResource) ke model editor.
export function desainKeEditor(d) {
  const k = d.konfigurasi || {};
  const dasar = { lengan: d.tipe_lengan || 'short', warna: d.warna_dasar || '#ffffff', gradien: k.gradien || null, diedit_admin: !!k.diedit_admin };

  if (k.versi !== VERSI) return { ...dasar, ...dariFormatLama(d, k) };

  const lapisan = (k.lapisan || [])
    .map((l) => (l.jenis === 'gambar' ? { ...l, url: urlAset(d[l.slot]), asli: urlAset(d[l.slot]) } : l))
    .filter((l) => l.jenis === 'teks' || l.url);
  const motif = d.pola_depan ? { url: urlAset(d.pola_depan), skala: k.motif?.skala ?? 1, sudut: k.motif?.sudut ?? 0 } : null;
  return { ...dasar, lapisan, motif };
}

const fileBaru = (url) => typeof url === 'string' && (url.startsWith('blob:') || url.startsWith('data:'));

async function keBerkas(url, nama) {
  const blob = await (await fetch(url)).blob();
  const ekstensi = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
  return [blob, `${nama}.${ekstensi}`];
}

// Gambar dari editor masih berupa blob:/data: URL; diubah jadi file supaya bisa diunggah multipart.
// `asli` = desain sebelum diedit (null untuk desain baru), dipakai untuk menghapus file yang dibuang.
// `opsi`: { status: 'draf', nama, pratinjau: Blob } untuk simpan draft dari editor pelanggan.
export async function editorKeFormData(desain, asli = null, opsi = {}) {
  const fd = new FormData();
  if (opsi.status) fd.append('status', opsi.status);
  if (opsi.nama !== undefined) fd.append('nama', opsi.nama.trim().slice(0, 60));
  if (opsi.pratinjau) fd.append('pratinjau', opsi.pratinjau, `pratinjau.${opsi.pratinjau.type.split('/')[1] || 'png'}`);
  const teks = desain.lapisan.filter((l) => l.jenis === 'teks' && l.teks.trim());
  const logo = desain.lapisan.find((l) => l.jenis === 'gambar' && l.slot === 'file_logo');

  fd.append('warna_dasar', desain.warna);
  fd.append('tipe_lengan', desain.lengan);
  // Kolom lama tetap diisi supaya daftar desain di admin dan notifikasi WhatsApp masih bisa membacanya.
  fd.append('teks_kustom', teks.map((l) => l.teks.trim()).join(' / ').slice(0, 100));
  if (teks[0]) fd.append('warna_teks', teks[0].warna);
  if (logo) {
    fd.append('posisi_decal', JSON.stringify(logo.pos));
    fd.append('rotasi_decal', logo.sudut);
    fd.append('skala_logo', logo.skala);
  }

  fd.append(
    'konfigurasi',
    JSON.stringify({
      versi: VERSI,
      gradien: desain.gradien,
      motif: desain.motif ? { skala: desain.motif.skala, sudut: desain.motif.sudut } : null,
      lapisan: desain.lapisan.map(({ url: _url, asli: _asli, ...l }) => l),
      ...(desain.diedit_admin ? { diedit_admin: true } : {}),
    }),
  );

  const sumber = Object.fromEntries(SLOT_GAMBAR.map((s) => [s, desain.lapisan.find((l) => l.jenis === 'gambar' && l.slot === s)?.url]));
  sumber.pola_depan = desain.motif?.url;
  const sumberAsli = asli
    ? { ...Object.fromEntries(SLOT_GAMBAR.map((s) => [s, asli.lapisan.find((l) => l.jenis === 'gambar' && l.slot === s)?.url])), pola_depan: asli.motif?.url }
    : {};

  for (const [kolom, url] of Object.entries(sumber)) {
    if (fileBaru(url)) {
      const [blob, nama] = await keBerkas(url, kolom);
      fd.append(kolom, blob, nama);
    } else if (!url && sumberAsli[kolom]) {
      fd.append(`hapus_${kolom}`, '1');
    }
  }
  // Pola belakang tidak dipakai lagi; motif berlaku untuk kedua sisi dari pola_depan.
  if (asli) fd.append('hapus_pola_belakang', '1');

  return fd;
}

// Setelah tersimpan, gambar di editor diarahkan ke URL server supaya tidak diunggah ulang di simpan berikutnya.
export function pakaiUrlServer(desain, res) {
  return {
    ...desain,
    lapisan: desain.lapisan.map((l) => (l.jenis === 'gambar' && res[l.slot] ? { ...l, url: urlAset(res[l.slot]) } : l)),
    motif: desain.motif && res.pola_depan ? { ...desain.motif, url: urlAset(res.pola_depan) } : desain.motif,
  };
}
