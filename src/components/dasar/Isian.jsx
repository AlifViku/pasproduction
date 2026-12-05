import { useId } from 'react';

const KELAS_KONTROL =
  'block w-full min-h-11 px-3.5 py-2.5 rounded-tombol bg-permukaan text-[15px] text-tinta ' +
  'border border-garis-kuat transition-[border-color,box-shadow] duration-[120ms] ' +
  'hover:border-tinta focus-visible:outline-none focus-visible:border-brand-tua focus-visible:shadow-[0_0_0_3px_rgb(37_99_235_/_0.2)] ' +
  'disabled:bg-latar disabled:text-tinta-lembut disabled:hover:border-garis-kuat ' +
  'aria-invalid:border-bahaya aria-invalid:focus-visible:shadow-[0_0_0_1px_var(--color-bahaya)]';

// Pembungkus label + kontrol + keterangan + pesan galat. Kontrolnya dibuat lewat render prop
// supaya id dan aria-describedby selalu tersambung dengan benar.
function Bidang({ label, keterangan, galat, wajib, className = '', children }) {
  const id = useId();
  const idKeterangan = keterangan ? `${id}-ket` : undefined;
  const idGalat = galat ? `${id}-galat` : undefined;
  const describedBy = [idKeterangan, idGalat].filter(Boolean).join(' ') || undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="block mb-1.5 text-sm font-semibold text-tinta">
        {label}
        {/* Bintang cuma penanda visual; pembaca layar sudah tahu dari atribut required. */}
        {wajib && (
          <span aria-hidden="true" className="ml-0.5 text-bahaya">
            *
          </span>
        )}
      </label>
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': galat ? true : undefined,
        required: wajib,
      })}
      {keterangan && (
        <p id={idKeterangan} className="mt-1.5 text-sm text-tinta-lembut">
          {keterangan}
        </p>
      )}
      {galat && (
        <p id={idGalat} className="mt-1.5 text-sm font-medium text-bahaya">
          {galat}
        </p>
      )}
    </div>
  );
}

export function Isian({ label, keterangan, galat, wajib, className, ...sisa }) {
  return (
    <Bidang label={label} keterangan={keterangan} galat={galat} wajib={wajib} className={className}>
      {(atribut) => <input className={KELAS_KONTROL} {...atribut} {...sisa} />}
    </Bidang>
  );
}

export function Pilihan({ label, keterangan, galat, wajib, className, children, ...sisa }) {
  return (
    <Bidang label={label} keterangan={keterangan} galat={galat} wajib={wajib} className={className}>
      {(atribut) => (
        <select className={`${KELAS_KONTROL} pr-9`} {...atribut} {...sisa}>
          {children}
        </select>
      )}
    </Bidang>
  );
}

export function IsianPanjang({ label, keterangan, galat, wajib, className, rows = 4, ...sisa }) {
  return (
    <Bidang label={label} keterangan={keterangan} galat={galat} wajib={wajib} className={className}>
      {(atribut) => <textarea rows={rows} className={`${KELAS_KONTROL} resize-y`} {...atribut} {...sisa} />}
    </Bidang>
  );
}
