import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

// Memakai <dialog> bawaan browser: Escape menutup, fokus terkunci di dalam,
// dan fokus kembali ke elemen pemicu setelah ditutup.
export default function Dialog({ terbuka, onTutup, judul, keterangan, aksi, lebar = 'max-w-lg', children }) {
  const ref = useRef(null);
  const idJudul = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (terbuka && !el.open) el.showModal();
    if (!terbuka && el.open) el.close();
  }, [terbuka]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={idJudul}
      onClose={onTutup}
      onClick={(e) => {
        if (e.target === ref.current) onTutup?.();
      }}
      className={`m-auto w-[calc(100%-2rem)] ${lebar} p-0 rounded-panel bg-permukaan text-tinta shadow-melayang backdrop:bg-tinta/50`}
    >
      <div className="flex items-start justify-between gap-4 px-5 pt-5 sm:px-6">
        <div className="min-w-0">
          <h2 id={idJudul} className="text-lg font-bold">
            {judul}
          </h2>
          {keterangan && <p className="mt-1 text-sm text-tinta-lembut">{keterangan}</p>}
        </div>
        <button
          type="button"
          onClick={onTutup}
          aria-label="Tutup"
          className="-mr-2 -mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-tombol text-tinta-lembut hover:bg-latar hover:text-tinta"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      <div className="px-5 py-4 sm:px-6">{children}</div>
      {aksi && <div className="flex flex-wrap justify-end gap-2 border-t border-garis px-5 py-4 sm:px-6">{aksi}</div>}
    </dialog>
  );
}
