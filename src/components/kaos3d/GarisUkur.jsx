import { Html, Line } from '@react-three/drei';
import { cm } from '../../lib/ukuran';

// Titik ukur di koordinat lokal model kaos (sebelum grup diskalakan 4x), diambil dari geometri
// shirt_baked.glb / shirt_long.glb: bahu y 0,20, dada tepat di bawah ketiak, bawah kaos y -0,35.
// z sedikit di depan permukaan kain supaya garis tidak tenggelam.
const TITIK = {
  LB: [[-0.165, 0.2, 0.1], [0.165, 0.2, 0.1]],
  LD: [[-0.142, -0.05, 0.152], [0.142, -0.05, 0.152]],
  PB: [[0.05, 0.236, 0.07], [0.05, -0.345, 0.14]],
  PL: {
    short: [[0.172, 0.215, 0.09], [0.258, 0.012, 0.1]],
    long: [[0.172, 0.215, 0.09], [0.338, -0.315, 0.06]],
  },
};

// Posisi label di sepanjang garis (0 = awal, 1 = akhir) dan geseran supaya tidak menutupi garis lain.
const LETAK_LABEL = { LB: [0.28, [0, 0.03, 0]], LD: [0.5, [0, 0.03, 0]], PB: [0.62, [0.06, 0, 0]], PL: [0.5, [0.07, 0.02, 0]] };

const tengah = ([a, b], t) => a.map((v, i) => v + (b[i] - v) * t);

function SatuGaris({ kode, titik, nilai }) {
  const [t, geser] = LETAK_LABEL[kode];
  const posLabel = tengah(titik, t).map((v, i) => v + geser[i]);
  return (
    <group>
      {/* Garis putih di bawah garis biru: tetap terlihat di kaos gelap maupun terang. */}
      <Line points={titik} color="#ffffff" lineWidth={6} depthTest={false} renderOrder={10} />
      <Line points={titik} color="#1d4ed8" lineWidth={2.5} depthTest={false} renderOrder={11} />
      {titik.map((p) => (
        <mesh key={p.join()} position={p} renderOrder={12}>
          <sphereGeometry args={[0.008, 12, 12]} />
          <meshBasicMaterial color="#1d4ed8" depthTest={false} />
        </mesh>
      ))}
      <Html position={posLabel} center zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
        <span className="angka whitespace-nowrap rounded-tombol bg-tinta px-2 py-0.5 text-xs font-bold text-white shadow-melayang">
          {kode}: {cm(nilai)}cm
        </span>
      </Html>
    </group>
  );
}

// ukur: { LD, LB, PB, PL } dalam cm. Garis hanya digambar untuk ukuran yang ada angkanya.
export default function GarisUkur({ ukur, lengan }) {
  return (
    <>
      {['LB', 'LD', 'PB', 'PL'].map((kode) => {
        if (ukur?.[kode] == null) return null;
        const titik = kode === 'PL' ? TITIK.PL[lengan === 'long' ? 'long' : 'short'] : TITIK[kode];
        return <SatuGaris key={kode} kode={kode} titik={titik} nilai={ukur[kode]} />;
      })}
    </>
  );
}
