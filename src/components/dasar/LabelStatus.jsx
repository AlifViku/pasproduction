// Status mengikuti konstanta STATUS di model Pesanan dan Pembayaran (backend).
const NADA_STATUS = {
  'Menunggu Pembayaran': 'peringatan',
  'Pembayaran Diterima': 'netral',
  'Desain Direview': 'netral',
  'Pemotongan Kain': 'netral',
  'Sablon/Bordir': 'netral',
  Penjahitan: 'netral',
  'Quality Control': 'netral',
  'Dalam Pengiriman': 'netral',
  Selesai: 'sukses',
  Lunas: 'sukses',
  Dibatalkan: 'bahaya',
  Ditolak: 'bahaya',
  Gagal: 'bahaya',
  Aktif: 'sukses',
  Nonaktif: 'bahaya',
  Terhubung: 'sukses',
  'Tidak terhubung': 'peringatan',
};

const KELAS_NADA = {
  netral: 'bg-latar text-tinta border-garis',
  peringatan: 'bg-peringatan-latar text-peringatan border-peringatan/30',
  sukses: 'bg-sukses-latar text-sukses border-sukses/30',
  bahaya: 'bg-bahaya-latar text-bahaya border-bahaya/30',
};

export default function LabelStatus({ status, className = '' }) {
  const nada = NADA_STATUS[status] ?? 'netral';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-tombol border text-[13px] font-semibold whitespace-nowrap ${KELAS_NADA[nada]} ${className}`}
    >
      {status}
    </span>
  );
}
