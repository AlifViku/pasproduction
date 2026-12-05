import { urlAset } from './api';

// Kolom file di tabel desain_3d dan nama state-nya di editor 3D.
const FILE = {
  file_logo: 'logoImage',
  pola_depan: 'patternFrontImage',
  pola_belakang: 'patternBackImage',
  desain_penuh_depan: 'fullDesignFront',
  desain_penuh_belakang: 'fullDesignBack',
};

// Pengaturan editor yang tidak punya kolom sendiri disimpan di kolom JSON "konfigurasi".
const KONFIGURASI = [
  'decalRot', 'logoFlipX',
  'patternFrontScale', 'patternBackScale', 'patternFrontRotation', 'patternBackRotation', 'patternFrontFlipX', 'patternBackFlipX',
  'fullDesignFrontScale', 'fullDesignBackScale', 'fullDesignFrontFlipX', 'fullDesignBackFlipX',
  'textFont', 'textPos', 'textRot', 'textScale', 'textRotation', 'textFlipX',
];

export function desainKeEditor(d) {
  const k = d.konfigurasi || {};
  return {
    ...Object.fromEntries(KONFIGURASI.filter(n => k[n] !== undefined).map(n => [n, k[n]])),
    ...Object.fromEntries(Object.entries(FILE).map(([kolom, n]) => [n, urlAset(d[kolom])])),
    color: d.warna_dasar,
    sleeve: d.tipe_lengan,
    decalPos: d.posisi_decal,
    logoRotation: d.rotasi_decal,
    logoScale: d.skala_logo,
    textValue: d.teks_kustom || '',
    textColor: d.warna_teks || '#ffffff',
    isEditedByAdmin: !!k.diedit_admin,
  };
}

const fileBaru = (url) => typeof url === 'string' && (url.startsWith('blob:') || url.startsWith('data:'));

// Gambar dari editor masih berupa blob:/data: URL; diubah jadi file supaya bisa diunggah multipart.
export async function editorKeFormData(e, asli = null) {
  const fd = new FormData();
  fd.append('warna_dasar', e.color);
  if (e.sleeve) fd.append('tipe_lengan', e.sleeve);
  if (e.decalPos) fd.append('posisi_decal', JSON.stringify(e.decalPos));
  if (e.logoRotation !== undefined) fd.append('rotasi_decal', e.logoRotation);
  if (e.logoScale !== undefined) fd.append('skala_logo', e.logoScale);
  fd.append('teks_kustom', e.textValue || '');
  if (e.textColor) fd.append('warna_teks', e.textColor);

  const konfigurasi = Object.fromEntries(KONFIGURASI.filter(n => e[n] !== undefined).map(n => [n, e[n]]));
  fd.append('konfigurasi', JSON.stringify(konfigurasi));

  for (const [kolom, nama] of Object.entries(FILE)) {
    const url = e[nama];
    if (fileBaru(url)) {
      const blob = await (await fetch(url)).blob();
      const ekstensi = (blob.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
      fd.append(kolom, blob, `${kolom}.${ekstensi}`);
    } else if (!url && asli?.[nama]) {
      fd.append(`hapus_${kolom}`, '1');
    }
  }

  return fd;
}
