// Potongan tampilan yang sama di semua halaman admin: judul halaman dan tabel data.

export function JudulHalaman({ judul, keterangan, aksi }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold sm:text-3xl">{judul}</h1>
        {keterangan && <p className="mt-1 text-[15px] text-tinta-lembut">{keterangan}</p>}
      </div>
      {aksi && <div className="flex flex-wrap gap-2">{aksi}</div>}
    </div>
  );
}

// Tabel digulir ke samping di dalam bingkainya sendiri, jadi halaman tidak ikut melebar di HP.
export function Tabel({ kepala, children, className = '' }) {
  return (
    <div className={`overflow-x-auto rounded-panel border border-garis bg-permukaan ${className}`}>
      <table className="w-full text-left text-[15px]">
        <thead className="border-b border-garis bg-latar text-sm text-tinta-lembut">
          <tr>
            {kepala.map((k) => {
              const { teks, kanan } = typeof k === 'string' ? { teks: k } : k;
              return (
                <th key={teks} scope="col" className={`whitespace-nowrap px-4 py-3 font-semibold ${kanan ? 'text-right' : ''}`}>
                  {teks}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-garis">{children}</tbody>
      </table>
    </div>
  );
}

export const sel = 'px-4 py-3.5 align-top';

// Baris pengganti isi tabel untuk keadaan kosong, memuat, dan galat.
export function BarisKeadaan({ kolom, children }) {
  return (
    <tr>
      <td colSpan={kolom} className="p-4">
        {children}
      </td>
    </tr>
  );
}
