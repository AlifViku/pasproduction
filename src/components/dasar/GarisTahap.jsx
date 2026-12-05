// Ambil tahap produksi dari daftar status backend: dari "Pembayaran Diterima" sampai "Selesai".
export function alurProduksi(semuaStatus = []) {
  const awal = semuaStatus.indexOf('Pembayaran Diterima');
  const akhir = semuaStatus.indexOf('Selesai');
  return awal < 0 || akhir < 0 ? [] : semuaStatus.slice(awal, akhir + 1);
}
