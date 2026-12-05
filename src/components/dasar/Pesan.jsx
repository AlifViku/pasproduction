import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';

const NADA = {
  info: { kelas: 'bg-permukaan border-garis-kuat text-tinta', Ikon: Info },
  sukses: { kelas: 'bg-sukses-latar border-sukses/40 text-sukses', Ikon: CheckCircle2 },
  peringatan: { kelas: 'bg-peringatan-latar border-peringatan/40 text-peringatan', Ikon: TriangleAlert },
  bahaya: { kelas: 'bg-bahaya-latar border-bahaya/40 text-bahaya', Ikon: AlertCircle },
};

// Kotak pesan untuk hasil aksi (berhasil simpan, galat dari server, dan sejenisnya).
export default function Pesan({ nada = 'info', judul, children, className = '' }) {
  const { kelas, Ikon } = NADA[nada];
  return (
    <div
      role={nada === 'bahaya' ? 'alert' : 'status'}
      className={`flex gap-3 p-3.5 border rounded-tombol text-sm ${kelas} ${className}`}
    >
      <Ikon className="mt-0.5 h-4.5 w-4.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        {judul && <p className="font-semibold">{judul}</p>}
        {children && <div className={judul ? 'mt-0.5' : ''}>{children}</div>}
      </div>
    </div>
  );
}
