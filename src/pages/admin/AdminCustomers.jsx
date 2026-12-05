import { useState } from 'react';
import { api } from '../../lib/api';
import { nomorWa, useMuat } from '../../lib/format';
import { Isian, Tombol, Dialog, Pesan, LabelStatus, KeadaanMemuat, KeadaanGalat, KeadaanKosong, kelasTombol } from '../../components/dasar';
import { JudulHalaman, Tabel, BarisKeadaan, sel } from '../../components/admin/Tabel';

export default function AdminCustomers() {
  const { data, memuat, galat, muatUlang } = useMuat(() => api.get('/admin/pelanggan', { per_halaman: 500 }));
  const semua = data?.data || [];
  const [cari, setCari] = useState('');
  const [target, setTarget] = useState(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const [galatUbah, setGalatUbah] = useState('');

  const kata = cari.trim().toLowerCase();
  const tampil = semua.filter(
    (u) => !kata || [u.nama, u.email, u.nomor_telepon].some((v) => v?.toLowerCase().includes(kata)),
  );

  const tutup = () => {
    setTarget(null);
    setGalatUbah('');
  };

  // Menonaktifkan akun juga mengeluarkan pelanggan itu dari semua perangkat.
  const ubahStatus = async () => {
    setMenyimpan(true);
    try {
      await api.put(`/admin/pelanggan/${target.id}/status`, { status: target.status === 'active' ? 'inactive' : 'active' });
      tutup();
      muatUlang();
    } catch (err) {
      setGalatUbah(err.message);
    } finally {
      setMenyimpan(false);
    }
  };

  const nonaktifkan = target?.status === 'active';

  return (
    <>
      <JudulHalaman judul="Pelanggan" />

      <Isian label="Cari nama, email, atau nomor" type="search" value={cari} onChange={(e) => setCari(e.target.value)} className="mb-4 max-w-md" />

      <Tabel kepala={['Nama', 'WhatsApp', 'Alamat', { teks: 'Pesanan', kanan: true }, 'Status', '']}>
        {memuat && !data ? (
          <BarisKeadaan kolom={6}>
            <KeadaanMemuat teks="Memuat pelanggan..." />
          </BarisKeadaan>
        ) : galat ? (
          <BarisKeadaan kolom={6}>
            <KeadaanGalat pesan={galat} onCobaLagi={muatUlang} />
          </BarisKeadaan>
        ) : tampil.length === 0 ? (
          <BarisKeadaan kolom={6}>
            <KeadaanKosong judul={semua.length === 0 ? 'Belum ada pelanggan' : 'Tidak ada yang cocok'} />
          </BarisKeadaan>
        ) : (
          tampil.map((u) => (
            <tr key={u.id}>
              <td className={`${sel} min-w-44`}>
                <p className="font-semibold">{u.nama}</p>
                <p className="text-sm text-tinta-lembut">{u.email}</p>
              </td>
              <td className={`${sel} whitespace-nowrap`}>
                {u.nomor_telepon ? (
                  <a
                    href={`https://wa.me/${nomorWa(u.nomor_telepon)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="angka font-medium text-brand-tua underline underline-offset-4 hover:decoration-2"
                  >
                    {u.nomor_telepon}
                  </a>
                ) : (
                  <span className="text-tinta-lembut">Belum diisi</span>
                )}
              </td>
              <td className={`${sel} min-w-48 max-w-xs text-tinta-lembut`}>{u.alamat || 'Belum diisi'}</td>
              <td className={`${sel} angka text-right`}>{u.jumlah_pesanan}</td>
              <td className={sel}>
                <LabelStatus status={u.status === 'active' ? 'Aktif' : 'Nonaktif'} />
              </td>
              <td className={`${sel} text-right`}>
                <button type="button" onClick={() => setTarget(u)} className={kelasTombol({ varian: 'teks', className: 'whitespace-nowrap' })}>
                  {u.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </td>
            </tr>
          ))
        )}
      </Tabel>

      <Dialog
        terbuka={!!target}
        onTutup={tutup}
        judul={`${nonaktifkan ? 'Nonaktifkan' : 'Aktifkan'} akun ${target?.nama ?? ''}?`}
        keterangan={nonaktifkan ? 'Pelanggan langsung keluar dan tidak bisa masuk lagi.' : 'Pelanggan bisa masuk lagi.'}
        aksi={
          <>
            <Tombol varian="kedua" onClick={tutup}>
              Kembali
            </Tombol>
            <Tombol varian={nonaktifkan ? 'bahaya' : 'utama'} memuat={menyimpan} teksMemuat="Menyimpan..." onClick={ubahStatus}>
              {nonaktifkan ? 'Ya, nonaktifkan' : 'Ya, aktifkan'}
            </Tombol>
          </>
        }
      >
        {galatUbah && <Pesan nada="bahaya">{galatUbah}</Pesan>}
      </Dialog>
    </>
  );
}
