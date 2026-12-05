import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { rupiah, labelSkema } from '../../lib/format';
import { Dialog, Tombol, Pesan, Pilihan, kelasTombol } from '../dasar';

// Kartu pilihan berbentuk radio asli, jadi bisa dipilih pakai keyboard (panah) dan terbaca pembaca layar.
function PilihanRadio({ name, value, terpilih, onPilih, judul, nilai, catatan }) {
  return (
    <label
      className={`flex cursor-pointer gap-3 rounded-panel border p-3.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-tua ${
        terpilih ? 'border-brand-tua bg-brand-muda shadow-[inset_0_0_0_1px_var(--color-brand-tua)]' : 'border-garis hover:border-garis-kuat'
      }`}
    >
      <input type="radio" name={name} value={value} checked={terpilih} onChange={() => onPilih(value)} className="mt-1 accent-brand-tua" />
      <span className="min-w-0">
        <span className="block font-semibold">{judul}</span>
        {nilai && <span className="angka block font-extrabold">{nilai}</span>}
        {catatan && <span className="block text-sm text-tinta-lembut">{catatan}</span>}
      </span>
    </label>
  );
}

function Baris({ label, children, tebal = false }) {
  return (
    <div className={`flex justify-between gap-4 ${tebal ? 'py-2.5' : 'py-2'}`}>
      <dt className={tebal ? 'font-semibold' : 'text-tinta-lembut'}>{label}</dt>
      <dd className={`angka ${tebal ? 'text-xl font-extrabold' : 'font-semibold'}`}>{children}</dd>
    </div>
  );
}

// QRIS dibatasi gateway sampai sekitar Rp 10 juta per transaksi (termasuk kode unik).
const BATAS_QRIS = 9_999_000;

const jam = (iso) => (iso ? new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : null);

function TombolSalin({ teks }) {
  const [tersalin, setTersalin] = useState(false);
  return (
    <Tombol
      varian="kedua"
      onClick={async () => {
        await navigator.clipboard?.writeText(teks);
        setTersalin(true);
        setTimeout(() => setTersalin(false), 2000);
      }}
    >
      {tersalin ? 'Tersalin' : 'Salin'}
    </Tombol>
  );
}

// Isi utama saat menunggu dibayar: QR untuk QRIS, nomor VA untuk transfer bank, atau tombol ke halaman gateway.
function CaraBayar({ hasil, gateway, namaMetode }) {
  const kanal = hasil.kanal_pembayaran ?? '';
  const total = gateway?.total_bayar ?? hasil.nominal_bayar;
  const batas = jam(gateway?.kedaluwarsa);

  if (kanal === 'qris') {
    return (
      <div className="text-center">
        {gateway?.qris_image ? (
          <img src={gateway.qris_image} alt="Kode QR pembayaran" width="232" height="232" className="mx-auto h-58 w-58 rounded-panel border border-garis bg-white p-2" />
        ) : (
          <div className="mx-auto flex h-58 w-58 items-center justify-center rounded-panel border border-garis text-sm text-tinta-lembut">Menyiapkan QR...</div>
        )}
        <p className="mt-3 text-sm text-tinta-lembut">Bayar tepat</p>
        <p className="angka text-2xl font-extrabold">{rupiah(total)}</p>
        {batas && <p className="mt-1 text-sm text-tinta-lembut">Berlaku sampai {batas}</p>}
      </div>
    );
  }

  if (kanal.startsWith('va_')) {
    return (
      <div>
        <p className="text-sm text-tinta-lembut">Nomor Virtual Account {namaMetode}</p>
        {gateway?.nomor_va ? (
          <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
            <p className="angka text-2xl font-extrabold tracking-wide">{gateway.nomor_va}</p>
            <TombolSalin teks={gateway.nomor_va} />
          </div>
        ) : (
          <p className="mt-1 text-[15px] text-tinta-lembut">Menyiapkan nomor VA...</p>
        )}
        <dl className="mt-4 divide-y divide-garis border-y border-garis text-[15px]">
          <Baris label="Jumlah transfer" tebal>
            {rupiah(total)}
          </Baris>
          {batas && <Baris label="Berlaku sampai">{batas}</Baris>}
        </dl>
      </div>
    );
  }

  return (
    <div>
      <p className="text-[15px]">
        {namaMetode ? `Lanjutkan pembayaran di ${namaMetode}.` : 'Pilih metode di halaman Solosmartpay.'}
      </p>
      <dl className="mt-4 divide-y divide-garis border-y border-garis text-[15px]">
        <Baris label="Nominal" tebal>
          {rupiah(total)}
        </Baris>
        {batas && <Baris label="Berlaku sampai">{batas}</Baris>}
      </dl>
    </div>
  );
}

// Grup metode yang dipilih lewat dropdown di modal. Prefiks dipakai backend untuk membedakan kanal.
const GRUP = [
  { id: 'va', kunci: 'bank_va', judul: 'Virtual Account', catatan: 'Transfer dari bank pilihanmu', label: 'Bank' },
  { id: 'ew', kunci: 'ewallet', judul: 'E-wallet', catatan: 'OVO, ShopeePay, LinkAja', label: 'E-wallet' },
  { id: 'rt', kunci: 'gerai', judul: 'Gerai', catatan: 'Bayar tunai di kasir', label: 'Gerai' },
];

// Semua pembayaran lewat payment gateway (Solosmartpay; driver bypass langsung lunas untuk tes).
// Pembayaran pertama: DP 50% atau lunas. Setelah DP: pelunasan sisa tagihan.
export default function PembayaranModal({ isOpen, onClose, order, onSelesai }) {
  const pelunasan = (order?.total_dibayar || 0) > 0;
  const [skema, setSkema] = useState(pelunasan ? 'pelunasan' : 'dp');
  const [kanal, setKanal] = useState('qris');
  const [metode, setMetode] = useState({});
  const [kodePilihan, setKodePilihan] = useState({});
  const [langkah, setLangkah] = useState('pilih');
  const [hasil, setHasil] = useState(null);
  const [gateway, setGateway] = useState(null);
  const [galat, setGalat] = useState('');
  const [konfirmasi, setKonfirmasi] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    api
      .get('/metode-bayar')
      .then((res) => setMetode(res))
      .catch(() => setMetode({}));
  }, [isOpen]);

  // Selama menunggu, tanya status ke backend tiap 4 detik (backend ikut bertanya ke gateway kalau webhook belum masuk).
  const idMenunggu = langkah === 'menunggu' ? hasil?.id : null;
  useEffect(() => {
    if (!idMenunggu) return;
    let aktif = true;
    const cek = async () => {
      try {
        const res = await api.get(`/pembayaran/${idMenunggu}`);
        if (!aktif) return;
        setHasil(res.data);
        if (res.gateway) setGateway(res.gateway);
        if (res.data.status_pembayaran === 'Lunas') setLangkah('selesai');
        else if (res.data.status_pembayaran === 'Gagal') setLangkah('gagal');
      } catch {
        // Gagal sesaat (jaringan) tidak menghentikan pengecekan berikutnya.
      }
    };
    const t = setInterval(cek, 4000);
    return () => {
      aktif = false;
      clearInterval(t);
    };
  }, [idMenunggu]);

  if (!isOpen || !order) return null;

  const total = order.total_harga;
  const dp = Math.round(total * 0.5);
  const sisa = order.sisa_tagihan ?? total;
  const tagihan = skema === 'dp' ? dp : skema === 'lunas' ? total : sisa;
  const memproses = langkah === 'proses';
  const qrisBisa = tagihan <= BATAS_QRIS;
  const daftar = (grup) => metode[GRUP.find((x) => x.id === grup)?.kunci] ?? [];
  const kodeAktif = (grup) => kodePilihan[grup] || daftar(grup)[0]?.kode || '';
  // kanal dari backend berbentuk "va_BR", "ew_OV", "rt_FT".
  const namaMetode = (kanalPenuh) => {
    const [grup, kode] = String(kanalPenuh ?? '').split('_');
    return daftar(grup).find((m) => m.kode === kode)?.nama ?? null;
  };

  const grupAda = GRUP.filter((x) => daftar(x.id).length > 0);
  const pilihan = [
    qrisBisa && { id: 'qris', judul: 'QRIS', catatan: 'Scan dari aplikasi bank atau e-wallet' },
    // Grup dengan satu metode saja tidak perlu dropdown; namanya langsung jadi keterangan kartu.
    ...grupAda.map((x) => (daftar(x.id).length === 1 ? { ...x, catatan: daftar(x.id)[0].nama, label: null } : x)),
    // Kalau daftar metode gagal dimuat, pelanggan tetap bisa memilih di halaman Solosmartpay.
    grupAda.length === 0 && { id: 'lainnya', judul: 'Metode lain', catatan: 'Pilih di halaman pembayaran' },
  ].filter(Boolean);
  const kanalTerpilih = pilihan.some((p) => p.id === kanal) ? kanal : pilihan[0].id;
  const pakaiDaftar = GRUP.some((x) => x.id === kanalTerpilih);
  const kanalDikirim = pakaiDaftar ? `${kanalTerpilih}_${kodeAktif(kanalTerpilih)}` : kanalTerpilih;
  const labelMetode = pakaiDaftar
    ? `${kanalTerpilih === 'va' ? 'VA ' : ''}${namaMetode(kanalDikirim) ?? ''}`
    : pilihan.find((p) => p.id === kanalTerpilih).judul;

  const proses = async () => {
    setGalat('');
    setLangkah('proses');
    try {
      const res = await api.post(`/pesanan/${order.id}/bayar`, { skema, kanal: kanalDikirim });
      setHasil(res.data);
      setGateway(res.gateway ?? null);
      setLangkah(res.data.status_pembayaran === 'Lunas' ? 'selesai' : 'menunggu');
    } catch (err) {
      setGalat(err.message);
      setLangkah('pilih');
      setKonfirmasi(false);
    }
  };

  const tutup = () => {
    if (memproses) return;
    if (langkah !== 'pilih') onSelesai();
    onClose();
  };

  if (langkah === 'menunggu' && hasil) {
    const keGateway = !(hasil.kanal_pembayaran === 'qris' || hasil.kanal_pembayaran?.startsWith('va_'));
    const nama = namaMetode(hasil.kanal_pembayaran);
    const urlTujuan = gateway?.url_metode ?? hasil.url_bayar;
    return (
      <Dialog
        terbuka
        onTutup={tutup}
        judul="Selesaikan pembayaran"
        keterangan={`${order.kode_pesanan} · ${labelSkema[hasil.skema_pembayaran]}`}
        aksi={
          <>
            <Tombol varian="kedua" onClick={tutup}>
              Nanti saja
            </Tombol>
            {keGateway && urlTujuan && (
              <a href={urlTujuan} target="_blank" rel="noreferrer" className={kelasTombol()}>
                {nama ? `Bayar lewat ${nama}` : 'Buka halaman pembayaran'}
              </a>
            )}
          </>
        }
      >
        <CaraBayar hasil={hasil} gateway={gateway} namaMetode={nama} />
        <p role="status" className="mt-4 flex items-center gap-2 text-sm text-tinta-lembut">
          <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded-full border-2 border-garis border-t-tinta animate-spin" />
          Menunggu pembayaran masuk...
        </p>
        {!keGateway && hasil.url_bayar && (
          <a href={hasil.url_bayar} target="_blank" rel="noreferrer" className={kelasTombol({ varian: 'teks', className: '-ml-2 mt-1' })}>
            Buka di halaman Solosmartpay
          </a>
        )}
      </Dialog>
    );
  }

  if (langkah === 'gagal') {
    return (
      <Dialog
        terbuka
        onTutup={tutup}
        judul="Pembayaran tidak selesai"
        keterangan="Invoice kedaluwarsa atau dibatalkan. Belum ada uang yang terpotong."
        aksi={
          <>
            <Tombol varian="kedua" onClick={tutup}>
              Tutup
            </Tombol>
            <Tombol
              onClick={() => {
                setHasil(null);
                setGateway(null);
                setKonfirmasi(false);
                setLangkah('pilih');
              }}
            >
              Buat pembayaran baru
            </Tombol>
          </>
        }
      />
    );
  }

  if (langkah === 'selesai' && hasil) {
    return (
      <Dialog terbuka onTutup={tutup} judul="Pembayaran berhasil" keterangan="Pesananmu masuk antrean produksi." aksi={<Tombol onClick={tutup}>Selesai</Tombol>}>
        <dl className="divide-y divide-garis border-y border-garis text-[15px]">
          <Baris label="Pesanan">{order.kode_pesanan}</Baris>
          <Baris label="Skema">{labelSkema[hasil.skema_pembayaran]}</Baris>
          <Baris label="Nominal">{rupiah(hasil.nominal_bayar)}</Baris>
          {hasil.sisa_tagihan > 0 && <Baris label="Sisa tagihan">{rupiah(hasil.sisa_tagihan)}</Baris>}
        </dl>
        <p className="mt-4 text-sm text-tinta-lembut">Rinciannya juga dikirim ke WhatsApp {order.nomor_whatsapp}.</p>
      </Dialog>
    );
  }

  // Sebelum uang berpindah, tampilkan ringkasan dulu untuk dikonfirmasi.
  if (konfirmasi) {
    return (
      <Dialog
        terbuka
        onTutup={() => !memproses && setKonfirmasi(false)}
        judul={`Bayar ${rupiah(tagihan)}?`}
        keterangan="Periksa lagi sebelum membayar."
        aksi={
          <>
            <Tombol varian="kedua" onClick={() => setKonfirmasi(false)} disabled={memproses}>
              Kembali
            </Tombol>
            <Tombol onClick={proses} memuat={memproses} teksMemuat="Memproses...">
              Ya, bayar
            </Tombol>
          </>
        }
      >
        <dl className="divide-y divide-garis border-y border-garis text-[15px]">
          <Baris label="Pesanan">{order.kode_pesanan}</Baris>
          <Baris label="Skema">{labelSkema[skema]}</Baris>
          <Baris label="Metode">{labelMetode}</Baris>
          <Baris label="Nominal" tebal>
            {rupiah(tagihan)}
          </Baris>
          {skema === 'dp' && <Baris label="Sisa nanti">{rupiah(total - dp)}</Baris>}
        </dl>
        {galat && (
          <Pesan nada="bahaya" className="mt-3">
            {galat}
          </Pesan>
        )}
      </Dialog>
    );
  }

  return (
    <Dialog
      terbuka
      onTutup={tutup}
      judul={pelunasan ? 'Lunasi pesanan' : 'Bayar pesanan'}
      keterangan={`${order.kode_pesanan} · total ${rupiah(total)}`}
      aksi={
        <>
          <Tombol varian="kedua" onClick={tutup}>
            Batal
          </Tombol>
          <Tombol
            onClick={() => {
              setGalat('');
              setKonfirmasi(true);
            }}
          >
            Bayar {rupiah(tagihan)}
          </Tombol>
        </>
      }
    >
      <div className="space-y-5">
        {pelunasan ? (
          <dl className="divide-y divide-garis border-y border-garis text-[15px]">
            <Baris label="Sudah dibayar">{rupiah(order.total_dibayar)}</Baris>
            <Baris label="Sisa tagihan" tebal>
              {rupiah(sisa)}
            </Baris>
          </dl>
        ) : (
          <fieldset>
            <legend className="mb-2 font-semibold">Skema</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              <PilihanRadio name="skema" value="dp" terpilih={skema === 'dp'} onPilih={setSkema} judul="DP 50%" nilai={rupiah(dp)} catatan={`Sisa ${rupiah(total - dp)} nanti`} />
              <PilihanRadio name="skema" value="lunas" terpilih={skema === 'lunas'} onPilih={setSkema} judul="Lunas" nilai={rupiah(total)} />
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend className="mb-2 font-semibold">Metode</legend>
          <div className="space-y-2">
            {pilihan.map((k) => (
              <div key={k.id}>
                <PilihanRadio name="kanal" value={k.id} terpilih={kanalTerpilih === k.id} onPilih={setKanal} judul={k.judul} catatan={k.catatan} />
                {k.label && kanalTerpilih === k.id && (
                  <Pilihan
                    label={k.label}
                    value={kodeAktif(k.id)}
                    onChange={(e) => setKodePilihan((p) => ({ ...p, [k.id]: e.target.value }))}
                    className="mb-1 mt-2 pl-9"
                  >
                    {daftar(k.id).map((m) => (
                      <option key={m.kode} value={m.kode}>
                        {m.nama}
                      </option>
                    ))}
                  </Pilihan>
                )}
              </div>
            ))}
            {!qrisBisa && <p className="text-sm text-tinta-lembut">QRIS hanya sampai Rp 9.999.000.</p>}
          </div>
        </fieldset>

        {galat && <Pesan nada="bahaya">{galat}</Pesan>}
      </div>
    </Dialog>
  );
}
