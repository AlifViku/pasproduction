import { Link } from 'react-router-dom';
import { kelasTombol } from './kelasTombol';

export default function Tombol({
  varian = 'utama',
  ukuran = 'normal',
  penuh = false,
  memuat = false,
  teksMemuat,
  type = 'button',
  className = '',
  disabled,
  children,
  ...sisa
}) {
  return (
    <button
      type={type}
      disabled={disabled || memuat}
      aria-busy={memuat || undefined}
      className={kelasTombol({ varian, ukuran, penuh, className })}
      {...sisa}
    >
      {memuat ? teksMemuat ?? children : children}
    </button>
  );
}

export function TautanTombol({ varian = 'utama', ukuran = 'normal', penuh = false, className = '', ...sisa }) {
  return <Link className={kelasTombol({ varian, ukuran, penuh, className })} {...sisa} />;
}
