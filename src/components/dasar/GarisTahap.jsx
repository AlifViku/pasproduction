// Ambil tahap produksi dari daftar status backend: dari "Pembayaran Diterima" sampai "Selesai".
export function alurProduksi(semuaStatus = []) {
  const awal = semuaStatus.indexOf('Pembayaran Diterima');
  const akhir = semuaStatus.indexOf('Selesai');
  return awal < 0 || akhir < 0 ? [] : semuaStatus.slice(awal, akhir + 1);
}

// Satu ruas per tahap produksi, ruas yang sudah dilewati diisi ungu.
// Nama tahap sekarang sudah tertulis di dekatnya, jadi garis ini cuma penanda visual.
export default function GarisTahap({ alur, status }) {
  const posisi = alur.indexOf(status);
  if (posisi < 0) return null;
  return (
    <ol className="flex gap-1" aria-hidden="true">
      {alur.map((s, i) => (
        <li key={s} className={`h-1.5 flex-1 rounded-[1px] ${i <= posisi ? 'bg-brand' : 'bg-garis'}`} />
      ))}
    </ol>
  );
}
