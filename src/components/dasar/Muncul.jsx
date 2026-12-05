import { useEffect, useRef, useState } from 'react';

// Transisi masuk sekali saat bagian landing mulai terlihat, supaya mata mengikuti urutan baca.
// Tidak berulang, dan langsung tampil kalau pengguna memilih kurangi gerak.
export default function Muncul({ as: Tag = 'div', jeda = 0, className = '', children, ...sisa }) {
  const ref = useRef(null);
  const [tampil, setTampil] = useState(
    () => typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    if (tampil || !ref.current) return;
    const pengamat = new IntersectionObserver(
      ([entri]) => {
        if (entri.isIntersecting) {
          setTampil(true);
          pengamat.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );
    pengamat.observe(ref.current);
    return () => pengamat.disconnect();
  }, [tampil]);

  return (
    <Tag
      ref={ref}
      style={jeda ? { transitionDelay: `${jeda}ms` } : undefined}
      className={`transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] ${tampil ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} ${className}`}
      {...sisa}
    >
      {children}
    </Tag>
  );
}
