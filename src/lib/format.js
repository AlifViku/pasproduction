import { useCallback, useEffect, useState } from 'react';

export const rupiah = (n) => `Rp ${Math.round(Number(n) || 0).toLocaleString('id-ID')}`;

export const tanggal = (iso, opsi) => (iso ? new Date(iso).toLocaleDateString('id-ID', opsi) : '-');

export const labelSkema = { dp: 'DP 50%', lunas: 'Lunas', pelunasan: 'Pelunasan' };

export function labelUkuran(d) {
  if (d.tipe_ukuran === 'standard') return `Standar (${d.ukuran})`;
  // Nama lengkap, bukan singkatan PB/LD/PL/LB, supaya admin dan pelanggan langsung paham.
  return `Custom (panjang badan ${d.panjang_badan}, lebar dada ${d.lebar_dada}, panjang lengan ${d.panjang_lengan}, lebar bahu ${d.lebar_bahu} cm)`;
}

export function nomorWa(nomor) {
  const angka = String(nomor || '').replace(/\D/g, '');
  if (angka.startsWith('0')) return `62${angka.slice(1)}`;
  if (angka.startsWith('8')) return `62${angka}`;
  return angka;
}

// Muat data sekali saat halaman dibuka; muatUlang dipakai setelah aksi yang mengubah data.
export function useMuat(fn, deps = []) {
  const [data, setData] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState('');

  const muatUlang = useCallback(async () => {
    setMemuat(true);
    try {
      setData(await fn());
      setGalat('');
    } catch (err) {
      setGalat(err.message);
    } finally {
      setMemuat(false);
    }
  // Pemanggil yang menentukan kapan data perlu dimuat ulang lewat deps.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    muatUlang();
  }, [muatUlang]);

  return { data, setData, memuat, galat, muatUlang };
}
