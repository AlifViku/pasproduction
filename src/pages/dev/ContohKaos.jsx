import { useEffect, useState } from 'react';
import AdeganKaos from '../../components/kaos3d/AdeganKaos';
import PanelEditor from '../../components/kaos3d/PanelEditor';
import { desainKosong, idBaru } from '../../lib/desain';

// Halaman uji visual editor tanpa login, hanya ada saat development.
// Parameter: ?lengan=long&gradien=1&sisi=back
export default function ContohKaos() {
  const q = new URLSearchParams(window.location.search);
  const [desain, setDesain] = useState(() => ({
    ...desainKosong(q.get('lengan') === 'long' ? 'long' : 'short'),
    warna: q.get('gradien') ? '#f97316' : '#1f2a44',
    gradien: q.get('gradien') ? { warna2: '#7c3aed', arah: q.get('arah') || 'vertikal' } : null,
    lapisan: [
      { id: idBaru(), jenis: 'teks', teks: 'PAS Production', font: 'bebas', warna: '#ffffff', skala: 0.06, sudut: 0, pos: [0, 0.1, 0.12], rot: [0, 0, 0] },
      { id: 'pilih', jenis: 'teks', teks: 'Bandung', font: 'pacifico', warna: '#facc15', skala: 0.05, sudut: -8, pos: [0, 0.0, 0.13], rot: [0, 0, 0] },
      { id: idBaru(), jenis: 'teks', teks: '24', font: 'anton', warna: '#ffffff', skala: 0.16, sudut: 0, pos: [0, 0.05, -0.11], rot: [0, Math.PI, 0] },
    ],
  }));
  const [terpilihId, setTerpilihId] = useState('pilih');
  const [tab, setTab] = useState('teks');
  const sisi = q.get('sisi') === 'back' ? 'back' : 'front';

  // ?foto=1: setelah adegan siap, isi kanvas WebGL ditaruh sebagai <img id="foto"> supaya bisa diambil lewat --dump-dom.
  useEffect(() => {
    if (!q.get('foto')) return;
    const t = setTimeout(() => {
      const c = document.querySelector('canvas');
      if (!c) return;
      const img = document.createElement('img');
      img.id = 'foto';
      img.src = c.toDataURL('image/png');
      document.body.appendChild(img);
    }, Number(q.get('foto')) * 1000 || 8000);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="fixed inset-0 flex bg-latar">
      <aside className="flex w-[23rem] flex-col border-r border-garis bg-permukaan">
        <PanelEditor
          desain={desain}
          ubah={(p) => setDesain((d) => ({ ...d, ...p }))}
          terpilihId={terpilihId}
          onPilih={setTerpilihId}
          sisi={sisi}
          setSisi={() => {}}
          tab={tab}
          setTab={setTab}
          denganAi={false}
        />
      </aside>
      <main className="flex-1">
        <AdeganKaos
          desain={desain}
          sisi={sisi}
          bisaEdit
          terpilihId={terpilihId}
          onPilih={setTerpilihId}
          onUbahLapisan={(id, p) => setDesain((d) => ({ ...d, lapisan: d.lapisan.map((l) => (l.id === id ? { ...l, ...p } : l)) }))}
        />
      </main>
    </div>
  );
}
