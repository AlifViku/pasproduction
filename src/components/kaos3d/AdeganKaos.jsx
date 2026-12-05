import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows, useGLTF, useTexture, Decal } from '@react-three/drei';
import * as THREE from 'three';
import { cariFont, cssFont, muatFont } from './font';
import GarisUkur from './GarisUkur';

// Lengan panjang dibuat dari model lengan pendek oleh scripts/buat_kaos_lengan_panjang.py.
const MODEL = { short: '/shirt_baked.glb', long: '/shirt_long.glb' };
useGLTF.preload(MODEL.short);
useGLTF.preload(MODEL.long);

// Batas kaos di koordinat model, dipakai untuk menghitung arah gradien.
const Y_ATAS = 0.27;
const Y_BAWAH = -0.36;
const X_LEBAR = 0.34;

const KEDALAMAN_DECAL = 0.22;
const ARAH_GRADIEN = { vertikal: 0, horizontal: 1, diagonal: 2 };

const rad = (derajat) => (derajat * Math.PI) / 180;

// Warna kaos dihitung di shader dari posisi titik, jadi gradien mengikuti bentuk kaos dari semua sisi.
function useMaterialKaos(dasar, warna, gradien) {
  const uniforms = useMemo(
    () => ({ uWarnaA: { value: new THREE.Color() }, uWarnaB: { value: new THREE.Color() }, uGradien: { value: 0 }, uArah: { value: 0 } }),
    [],
  );

  const material = useMemo(() => {
    const m = dasar.clone();
    m.color = new THREE.Color('#ffffff');
    m.aoMapIntensity = 0.25;
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vPosKaos;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPosKaos = position;');
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          '#include <common>\nvarying vec3 vPosKaos;\nuniform vec3 uWarnaA;\nuniform vec3 uWarnaB;\nuniform float uGradien;\nuniform float uArah;',
        )
        .replace(
          'vec4 diffuseColor = vec4( diffuse, opacity );',
          `float tV = clamp((${Y_ATAS.toFixed(3)} - vPosKaos.y) / ${(Y_ATAS - Y_BAWAH).toFixed(3)}, 0.0, 1.0);
           float tH = clamp((vPosKaos.x + ${X_LEBAR.toFixed(3)}) / ${(X_LEBAR * 2).toFixed(3)}, 0.0, 1.0);
           float t = uArah < 0.5 ? tV : (uArah < 1.5 ? tH : (tV + tH) * 0.5);
           vec3 warnaKaos = mix(uWarnaA, uWarnaB, smoothstep(0.0, 1.0, t) * uGradien);
           vec4 diffuseColor = vec4( warnaKaos, opacity );`,
        );
    };
    m.customProgramCacheKey = () => 'kaos-gradien';
    return m;
  }, [dasar, uniforms]);

  useEffect(() => () => material.dispose(), [material]);

  // THREE.Color sudah mengubah hex sRGB ke ruang warna linear.
  uniforms.uWarnaA.value.set(warna);
  uniforms.uWarnaB.value.set(gradien?.warna2 ?? warna);
  uniforms.uGradien.value = gradien ? 1 : 0;
  uniforms.uArah.value = ARAH_GRADIEN[gradien?.arah] ?? 0;

  return material;
}

function useTeksKanvas(teks, fontId, warna) {
  const font = cariFont(fontId);
  const [fontSiap, setFontSiap] = useState(0);

  useEffect(() => {
    let batal = false;
    muatFont(font).then(() => !batal && setFontSiap((n) => n + 1));
    return () => {
      batal = true;
    };
  }, [font]);

  const hasil = useMemo(() => {
    const ukuran = 200;
    const pad = 28;
    const baris = (teks || ' ').split('\n');
    const kanvas = document.createElement('canvas');
    const ctx = kanvas.getContext('2d');
    ctx.font = cssFont(font, ukuran);
    const lebar = Math.max(1, ...baris.map((b) => ctx.measureText(b).width));
    const tinggiBaris = ukuran * 1.3;
    kanvas.width = Math.ceil(lebar + pad * 2);
    kanvas.height = Math.ceil(tinggiBaris * baris.length + pad * 2);
    ctx.font = cssFont(font, ukuran);
    ctx.fillStyle = warna;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    baris.forEach((b, i) => ctx.fillText(b, kanvas.width / 2, pad + tinggiBaris * (i + 0.5)));
    const tekstur = new THREE.CanvasTexture(kanvas);
    tekstur.colorSpace = THREE.SRGBColorSpace;
    tekstur.anisotropy = 8;
    return { tekstur, aspek: kanvas.width / kanvas.height };
    // fontSiap memaksa gambar ulang setelah file font selesai diunduh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teks, font, warna, fontSiap]);

  useEffect(() => () => hasil.tekstur.dispose(), [hasil]);
  return hasil;
}

function DecalLapisan({ lapisan, tekstur, aspek, urutan, flipX = false }) {
  useEffect(() => {
    tekstur.wrapS = THREE.RepeatWrapping;
    tekstur.repeat.x = flipX ? -1 : 1;
    tekstur.center.set(0.5, 0.5);
    tekstur.needsUpdate = true;
  }, [tekstur, flipX]);

  const [rx, ry, rz] = lapisan.rot;
  return (
    <Decal position={lapisan.pos} rotation={[rx, ry, rz + rad(lapisan.sudut)]} scale={[lapisan.skala * aspek, lapisan.skala, KEDALAMAN_DECAL]}>
      <meshStandardMaterial map={tekstur} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-4 - urutan} roughness={0.85} />
    </Decal>
  );
}

function LapisanTeks({ lapisan, urutan, onAspek }) {
  const { tekstur, aspek } = useTeksKanvas(lapisan.teks, lapisan.font, lapisan.warna);
  useEffect(() => onAspek(lapisan.id, aspek), [lapisan.id, aspek, onAspek]);
  return <DecalLapisan lapisan={lapisan} tekstur={tekstur} aspek={aspek} urutan={urutan} />;
}

function LapisanGambar({ lapisan, urutan, onAspek }) {
  const tekstur = useTexture(lapisan.url);
  const aspek = tekstur.image ? tekstur.image.width / tekstur.image.height : 1;
  useEffect(() => {
    tekstur.colorSpace = THREE.SRGBColorSpace;
    tekstur.anisotropy = 8;
  }, [tekstur]);
  useEffect(() => onAspek(lapisan.id, aspek), [lapisan.id, aspek, onAspek]);
  return <DecalLapisan lapisan={lapisan} tekstur={tekstur} aspek={aspek} urutan={urutan} flipX={lapisan.flipX} />;
}

// Kotak putus-putus di sekeliling lapisan terpilih, ikut melengkung di permukaan kaos.
function KotakPilih({ lapisan, aspek }) {
  const lebar = lapisan.skala * aspek + 0.02;
  const tinggi = lapisan.skala + 0.02;
  const tekstur = useMemo(() => {
    const t = 256;
    const l = Math.round(t * (lebar / tinggi));
    const kanvas = document.createElement('canvas');
    kanvas.width = l;
    kanvas.height = t;
    const ctx = kanvas.getContext('2d');
    const tebal = 7;
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = tebal;
    ctx.setLineDash([22, 14]);
    ctx.strokeRect(tebal, tebal, l - tebal * 2, t - tebal * 2);
    ctx.setLineDash([]);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#1d4ed8';
    ctx.lineWidth = 5;
    const s = 26;
    for (const [x, y] of [[0, 0], [l - s, 0], [0, t - s], [l - s, t - s]]) {
      ctx.fillRect(x + 3, y + 3, s - 6, s - 6);
      ctx.strokeRect(x + 3, y + 3, s - 6, s - 6);
    }
    const tx = new THREE.CanvasTexture(kanvas);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }, [lebar, tinggi]);
  useEffect(() => () => tekstur.dispose(), [tekstur]);

  const [rx, ry, rz] = lapisan.rot;
  return (
    <Decal position={lapisan.pos} rotation={[rx, ry, rz + rad(lapisan.sudut)]} scale={[lebar, tinggi, KEDALAMAN_DECAL]}>
      <meshBasicMaterial map={tekstur} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-40} toneMapped={false} />
    </Decal>
  );
}

function Motif({ motif }) {
  const tekstur = useTexture(motif.url);
  useEffect(() => {
    tekstur.wrapS = THREE.RepeatWrapping;
    tekstur.wrapT = THREE.RepeatWrapping;
    tekstur.repeat.set(motif.skala, motif.skala);
    tekstur.center.set(0.5, 0.5);
    tekstur.colorSpace = THREE.SRGBColorSpace;
    tekstur.needsUpdate = true;
  }, [tekstur, motif.skala]);

  return [
    [[0, 0, 0.15], [0, 0, rad(motif.sudut)]],
    [[0, 0, -0.15], [0, Math.PI, rad(motif.sudut)]],
  ].map(([pos, rot]) => (
    <Decal key={pos[2]} position={pos} rotation={rot} scale={[2.5, 2.5, 0.3]}>
      <meshStandardMaterial map={tekstur} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1} />
    </Decal>
  ));
}

const titikLokal = (e) => e.object.worldToLocal(e.point.clone());

// Sumbu +Z lapisan harus menghadap keluar permukaan, sama seperti POSISI_AWAL (depan [0,0,0], belakang [0,π,0]).
// Kalau menghadap ke dalam, decal terproyeksi dari sisi sebaliknya dan teks/gambar tampil tercermin.
function rotasiDariNormal(titik, normal) {
  const bantu = new THREE.Object3D();
  bantu.position.copy(titik);
  bantu.lookAt(titik.clone().add(normal));
  return [bantu.rotation.x, bantu.rotation.y, bantu.rotation.z];
}

const SKALA_MIN = 0.03;
const SKALA_MAKS = { teks: 0.3, gambar: 0.5 };
const JANGKAU_SUDUT = 0.022;

// Titik p (koordinat model) dalam ruang lapisan: x ke kanan, y ke atas, z keluar permukaan.
function keRuangLapisan(l, p) {
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(l.rot[0], l.rot[1], l.rot[2] + rad(l.sudut)));
  return p.clone().sub(new THREE.Vector3(...l.pos)).applyQuaternion(q.invert());
}

// Lapisan teratas yang kotaknya memuat titik p.
function cariLapisan(lapisan, aspekRef, p) {
  for (let i = lapisan.length - 1; i >= 0; i--) {
    const l = lapisan[i];
    const aspek = aspekRef.current[l.id] ?? 1;
    const d = keRuangLapisan(l, p);
    if (Math.abs(d.x) <= (l.skala * aspek) / 2 + 0.01 && Math.abs(d.y) <= l.skala / 2 + 0.01 && Math.abs(d.z) < KEDALAMAN_DECAL / 2) {
      return l;
    }
  }
  return null;
}

// Posisi p dalam ruang lapisan kalau p ada di salah satu pegangan sudut kotak pilih (lihat KotakPilih).
function diSudut(l, aspek, p) {
  const d = keRuangLapisan(l, p);
  const sudutX = (l.skala * aspek) / 2 + 0.01;
  const sudutY = l.skala / 2 + 0.01;
  const kena = Math.abs(Math.abs(d.x) - sudutX) < JANGKAU_SUDUT && Math.abs(Math.abs(d.y) - sudutY) < JANGKAU_SUDUT && Math.abs(d.z) < KEDALAMAN_DECAL / 2;
  return kena ? d : null;
}

function Kaos({ desain, bisaEdit, terpilihId, onPilih, onUbahLapisan, ukur }) {
  const { nodes } = useGLTF(MODEL[desain.lengan] ?? MODEL.short);
  const mesh = useMemo(() => Object.values(nodes).find((n) => n.isMesh), [nodes]);
  const material = useMaterialKaos(mesh.material, desain.warna, desain.gradien);
  const seret = useRef(null);
  const aspekRef = useRef({});
  const [, setAspekVersi] = useState(0);
  const { controls, gl } = useThree();

  const catatAspek = useMemo(
    () => (id, aspek) => {
      if (aspekRef.current[id] === aspek) return;
      aspekRef.current[id] = aspek;
      setAspekVersi((n) => n + 1);
    },
    [],
  );

  useEffect(() => {
    const lepas = () => {
      if (!seret.current) return;
      seret.current = null;
      if (controls) controls.enabled = true;
    };
    window.addEventListener('pointerup', lepas);
    window.addEventListener('pointercancel', lepas);
    return () => {
      window.removeEventListener('pointerup', lepas);
      window.removeEventListener('pointercancel', lepas);
    };
  }, [controls]);

  const terpilih = desain.lapisan.find((l) => l.id === terpilihId);

  const mulaiSeret = (e) => {
    if (!bisaEdit) return;
    const p = titikLokal(e);

    // Pegangan sudut lapisan terpilih: tarik untuk mengubah ukuran, dihitung dari jarak ke titik tengah.
    const sudut = terpilih && diSudut(terpilih, aspekRef.current[terpilih.id] ?? 1, p);
    if (sudut) {
      e.stopPropagation();
      seret.current = { mode: 'ukuran', id: terpilih.id, skalaAwal: terpilih.skala, jarakAwal: Math.hypot(sudut.x, sudut.y) };
      if (controls) controls.enabled = false;
      return;
    }

    const kena = cariLapisan(desain.lapisan, aspekRef, p);
    if (!kena) return;
    e.stopPropagation();
    onPilih(kena.id);
    seret.current = { mode: 'geser', id: kena.id, geser: [kena.pos[0] - p.x, kena.pos[1] - p.y] };
    if (controls) controls.enabled = false;
  };

  const gerak = (e) => {
    if (!bisaEdit) return;
    const p = titikLokal(e);
    if (!seret.current) {
      const sudut = terpilih && diSudut(terpilih, aspekRef.current[terpilih.id] ?? 1, p);
      gl.domElement.style.cursor = sudut
        ? Math.sign(sudut.x) === Math.sign(sudut.y) ? 'nesw-resize' : 'nwse-resize'
        : cariLapisan(desain.lapisan, aspekRef, p) ? 'move' : 'grab';
      return;
    }
    e.stopPropagation();
    const s = seret.current;
    if (s.mode === 'ukuran') {
      const l = desain.lapisan.find((x) => x.id === s.id);
      if (!l) return;
      const d = keRuangLapisan(l, p);
      const skala = THREE.MathUtils.clamp((s.skalaAwal * Math.hypot(d.x, d.y)) / s.jarakAwal, SKALA_MIN, SKALA_MAKS[l.jenis]);
      onUbahLapisan(s.id, { skala });
      return;
    }
    onUbahLapisan(s.id, { pos: [p.x + s.geser[0], p.y + s.geser[1], p.z], rot: rotasiDariNormal(p, e.face.normal) });
  };


  return (
    <group position={[0, 0.2, 0]} scale={4}>
      <mesh
        castShadow
        receiveShadow
        geometry={mesh.geometry}
        material={material}
        onPointerDown={mulaiSeret}
        onPointerMove={gerak}
        onPointerOut={() => !seret.current && (gl.domElement.style.cursor = '')}
        dispose={null}
      >
        {desain.motif && (
          <Suspense fallback={null}>
            <Motif motif={desain.motif} />
          </Suspense>
        )}
        {desain.lapisan.map((l, i) =>
          l.jenis === 'teks' ? (
            l.teks.trim() && <LapisanTeks key={l.id} lapisan={l} urutan={i} onAspek={catatAspek} />
          ) : (
            <Suspense key={l.id} fallback={null}>
              <LapisanGambar lapisan={l} urutan={i} onAspek={catatAspek} />
            </Suspense>
          ),
        )}
        {bisaEdit && terpilih && <KotakPilih lapisan={terpilih} aspek={aspekRef.current[terpilih.id] ?? 1} />}
      </mesh>
      {ukur && <GarisUkur ukur={ukur} lengan={desain.lengan} />}
    </group>
  );
}

// Kaos diam; yang berputar kamera. Tombol Depan/Belakang menaikkan resetKamera untuk memutar kamera ke sisi itu,
// dan saat kamera diputar dengan mouse/jari, sisi yang menghadap kamera dilaporkan lewat onSisi.
function PengaturKamera({ sisi, resetKamera, onSisi }) {
  const { controls } = useThree();
  const aktif = useRef(false);
  const sisiTerakhir = useRef(sisi);
  const lapor = useRef(onSisi);
  lapor.current = onSisi;
  sisiTerakhir.current = sisi;

  useEffect(() => {
    if (resetKamera > 0) aktif.current = true;
  }, [resetKamera]);

  useEffect(() => {
    if (!controls) return;
    // Pengguna mulai memutar sendiri: hentikan animasi tombol supaya kamera tidak ditarik balik.
    const berhenti = () => (aktif.current = false);
    controls.addEventListener('start', berhenti);
    const cek = () => {
      // Selama animasi tombol berjalan, kamera masih melewati sisi lama; jangan dilaporkan,
      // kalau tidak tujuan animasi ikut berbalik dan kaos kembali ke sisi semula.
      if (aktif.current) return;
      const s = Math.abs(controls.getAzimuthalAngle()) > Math.PI / 2 ? 'back' : 'front';
      if (s !== sisiTerakhir.current) {
        sisiTerakhir.current = s;
        lapor.current?.(s);
      }
    };
    controls.addEventListener('change', cek);
    return () => {
      controls.removeEventListener('start', berhenti);
      controls.removeEventListener('change', cek);
    };
  }, [controls]);

  useFrame((_, delta) => {
    if (!aktif.current || !controls) return;
    const az = controls.getAzimuthalAngle();
    const target = sisiTerakhir.current === 'back' ? Math.PI : 0;
    // Selisih lewat jalur terpendek. OrbitControls menyimpan π sebagai -π, jadi selisih biasa tidak pernah nol
    // dan animasi tidak berhenti (kamera terus ditarik ke belakang).
    const selisih = Math.atan2(Math.sin(target - az), Math.cos(target - az));
    const polar = controls.getPolarAngle();
    const selesai = Math.abs(selisih) < 0.005 && Math.abs(polar - Math.PI / 2) < 0.005;
    const langkah = 1 - Math.exp(-8 * delta);
    controls.setAzimuthalAngle(selesai ? target : az + selisih * langkah);
    controls.setPolarAngle(selesai ? Math.PI / 2 : THREE.MathUtils.damp(polar, Math.PI / 2, 8, delta));
    controls.update();
    if (selesai) aktif.current = false;
  });

  return null;
}

// Gambar kecil dari kanvas untuk daftar draft. Kanvas memakai preserveDrawingBuffer, jadi bisa dibaca kapan saja.
export async function ambilPratinjau(gl, lebar = 480) {
  const sumber = gl?.domElement;
  if (!sumber?.width) return null;
  const kanvas = document.createElement('canvas');
  kanvas.width = lebar;
  kanvas.height = Math.round((lebar * sumber.height) / sumber.width);
  const ctx = kanvas.getContext('2d');
  ctx.fillStyle = '#f8f8fa';
  ctx.fillRect(0, 0, kanvas.width, kanvas.height);
  ctx.drawImage(sumber, 0, 0, kanvas.width, kanvas.height);
  return new Promise((ok) => kanvas.toBlob((b) => ok(b), 'image/webp', 0.82));
}

export default function AdeganKaos({
  desain,
  sisi = 'front',
  resetKamera = 0,
  bisaEdit = false,
  terpilihId = null,
  onPilih = () => {},
  onUbahLapisan = () => {},
  onSiap = () => {},
  onSisi = () => {},
  // Garis ukur LD, LB, PB, PL (cm) di depan kaos; null = tidak ditampilkan.
  ukur = null,
  className = '',
}) {
  return (
    <div className={`relative h-full w-full ${className}`}>
      <Canvas shadows camera={{ position: [0, 0, 5.5], fov: 45 }} gl={{ preserveDrawingBuffer: true }}
        onCreated={(state) => {
          onSiap(state.gl);
          if (import.meta.env.DEV) window.__adeganKaos = state;
        }} onPointerMissed={() => bisaEdit && onPilih(null)}>
        <ambientLight intensity={0.6} />
        <spotLight position={[5, 5, 5]} angle={0.15} penumbra={1} intensity={1} castShadow />
        <directionalLight position={[-5, 5, -5]} intensity={0.7} />
        <Environment preset="city" />
        <Suspense fallback={null}>
          <PengaturKamera sisi={sisi} resetKamera={resetKamera} onSisi={onSisi} />
          <Kaos
            desain={desain}
            bisaEdit={bisaEdit}
            terpilihId={terpilihId}
            onPilih={onPilih}
            onUbahLapisan={onUbahLapisan}
            ukur={ukur}
          />
        </Suspense>
        <ContactShadows position={[0, -1.8, 0]} opacity={0.35} scale={10} blur={2.4} far={3} />
        <OrbitControls makeDefault enablePan={false} minDistance={3} maxDistance={8} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2} />
      </Canvas>
    </div>
  );
}
