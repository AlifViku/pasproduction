import { Link } from 'react-router-dom';

// Logo asli PAS Production dari pemilik (latar kayu dibuang, lihat public/logo-pas-production.png).
// `terang` tetap diterima supaya pemanggil lama tidak rusak; logonya sudah bergaris hitam, terbaca di latar apa pun.
// eslint-disable-next-line no-unused-vars
export default function Logo({ ke = '/', terang = false, tinggi = 'h-12', className = '' }) {
  return (
    <Link to={ke} className={`inline-flex min-h-11 items-center ${className}`}>
      <img src="/logo-pas-production.png" alt="PAS Production" width="427" height="160" className={`${tinggi} w-auto`} />
    </Link>
  );
}
