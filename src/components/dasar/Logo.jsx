import { Link } from 'react-router-dom';
import { Shirt } from 'lucide-react';

// Logo sementara: ikon kaos + nama usaha. Diganti logo asli dari pemilik.
// `terang` dipakai di atas latar gelap (navbar transparan di hero landing).
export default function Logo({ ke = '/', terang = false, className = '' }) {
  return (
    <Link
      to={ke}
      className={`inline-flex min-h-11 items-center gap-2 transition-colors duration-200 ${terang ? 'text-white' : 'text-tinta'} ${className}`}
    >
      <Shirt className={`h-6 w-6 ${terang ? 'text-purple-300' : 'text-brand-tua'}`} strokeWidth={2.25} aria-hidden="true" />
      <span className="text-xl font-extrabold tracking-tight">
        PAS <span className={terang ? 'teks-brand-terang' : 'teks-brand'}>Production</span>
      </span>
    </Link>
  );
}
