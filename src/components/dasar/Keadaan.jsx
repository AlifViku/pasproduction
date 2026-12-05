import Tombol from './Tombol';

// Tiga keadaan wajib untuk setiap tampilan data: kosong, memuat, galat.
// Teksnya diisi dari halaman masing-masing supaya menyebut penyebab dan langkah berikutnya.

export function KeadaanKosong({ judul, keterangan, aksi, className = '' }) {
  return (
    <div className={`px-6 py-10 text-center bingkai-jahitan rounded-panel ${className}`}>
      <p className="text-base font-bold text-tinta">{judul}</p>
      {keterangan && <p className="mx-auto mt-1.5 max-w-md text-sm text-tinta-lembut">{keterangan}</p>}
      {aksi && <div className="mt-5 flex flex-wrap justify-center gap-2">{aksi}</div>}
    </div>
  );
}

export function KeadaanMemuat({ teks = 'Memuat data...', className = '' }) {
  return (
    <div role="status" aria-live="polite" className={`flex items-center justify-center gap-3 px-6 py-10 text-sm text-tinta-lembut ${className}`}>
      <span
        aria-hidden="true"
        className="h-4 w-4 rounded-full border-2 border-garis border-t-tinta animate-spin"
      />
      {teks}
    </div>
  );
}

export function KeadaanGalat({ judul = 'Data gagal dimuat', pesan, onCobaLagi, className = '' }) {
  return (
    <div role="alert" className={`px-6 py-10 text-center border border-bahaya/40 bg-bahaya-latar rounded-panel ${className}`}>
      <p className="text-base font-bold text-bahaya">{judul}</p>
      {pesan && <p className="mx-auto mt-1.5 max-w-md text-sm text-tinta">{pesan}</p>}
      {onCobaLagi && (
        <Tombol varian="kedua" className="mt-5" onClick={onCobaLagi}>
          Coba muat lagi
        </Tombol>
      )}
    </div>
  );
}
