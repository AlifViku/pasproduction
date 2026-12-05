"""Membuat public/shirt_long.glb dari public/shirt_baked.glb (kaos lengan pendek).

Kelim lengan pendek di model ini dilipat ke dalam (tepi terbukanya ada di sisi dalam lipatan).
Lipatan itu dibuang dulu supaya tidak tampak sebagai cincin, lalu lengan diekstrusi dari tepi luar
yang baru: cincin pertama memakai titik tepi itu sendiri (tanpa sambungan), cincin berikutnya
bergeser sepanjang sumbu lengan, mengecil, dan makin bulat sampai pergelangan.
Material dan tekstur disalin apa adanya.

Jalankan dari root proyek:  python scripts/buat_kaos_lengan_panjang.py
"""

import json
import struct
from collections import Counter, defaultdict
from pathlib import Path

import numpy as np

AKAR = Path(__file__).resolve().parent.parent
SUMBER = AKAR / 'public' / 'shirt_baked.glb'
TUJUAN = AKAR / 'public' / 'shirt_long.glb'

PANJANG = 0.34          # panjang tambahan lengan (satuan model; tinggi kaos ~0.61)
JUMLAH_CINCIN = 16
SKALA_PERGELANGAN = 0.62  # jari-jari di pergelangan dibanding bukaan lengan pendek
MIRING_KELUAR = 0.0     # >0 membuka lengan ke samping; 0 = mengikuti arah lengan pendek
GESER_UV = 0.06         # pergeseran uv total sepanjang lengan, supaya tekstur kain tidak tergaris lurus
T_AWAL = -0.008         # pangkal lengan baru: sedikit di atas potongan kelim (menumpang)
JUMLAH_SUDUT = 72
PELEBARAN_PANGKAL = 0.015  # cincin pertama sedikit lebih besar supaya menutupi tepi potongan
BATAS_LENGAN = 0.05     # jangkauan pencarian area lengan dari tepinya; lebih jauh merembet ke badan


def baca_glb(path):
    b = path.read_bytes()
    panjang_json = struct.unpack('<I', b[12:16])[0]
    j = json.loads(b[20:20 + panjang_json])
    awal_bin = 20 + panjang_json + 8
    return j, b[awal_bin:]


def accessor(j, biner, i):
    a = j['accessors'][i]
    bv = j['bufferViews'][a['bufferView']]
    jenis = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}[a['componentType']]
    n = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    awal = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
    data = np.frombuffer(biner, dtype=jenis, count=a['count'] * n, offset=awal)
    return data.reshape(-1, n) if n > 1 else data.copy()


def loop_tepi(posisi, indeks):
    """Semua loop tepi terbuka, berupa daftar indeks vertex asli yang berurutan."""
    kunci = {}
    wakil = np.empty(len(posisi), dtype=np.int64)
    for i, p in enumerate(np.round(posisi, 5)):
        wakil[i] = kunci.setdefault(tuple(p), len(kunci))
    asli = {}
    for i, w in enumerate(wakil):
        asli.setdefault(w, i)

    rusuk = Counter()
    for t in indeks.reshape(-1, 3):
        a, b, c = wakil[t]
        for u, v in ((a, b), (b, c), (c, a)):
            if u != v:
                rusuk[tuple(sorted((u, v)))] += 1
    tetangga = defaultdict(list)
    for (u, v), n in rusuk.items():
        if n == 1:
            tetangga[u].append(v)
            tetangga[v].append(u)

    terlihat = set()
    loops = []
    for mulai in tetangga:
        if mulai in terlihat:
            continue
        urut = [mulai]
        terlihat.add(mulai)
        sebelum, kini = None, mulai
        while True:
            lanjut = [x for x in tetangga[kini] if x != sebelum and x not in terlihat]
            if not lanjut:
                break
            sebelum, kini = kini, lanjut[0]
            urut.append(kini)
            terlihat.add(kini)
        loops.append([asli[w] for w in urut])
    return loops


def normal_bukaan(titik):
    pusat = titik.mean(0)
    _, _, vt = np.linalg.svd(titik - pusat)
    n = vt[2]
    if n[0] * np.sign(pusat[0]) - n[1] < 0:
        n = -n  # menghadap keluar (ke samping-bawah)
    return pusat, n


def buang_lipatan_kelim(posisi, indeks, loop):
    """Hapus segitiga lengan yang ada di luar bidang tepi terbuka (lapisan lipatan dan bibirnya).
    Area lengan dicari dengan menelusuri mesh dari tepi, jadi badan di dekat ketiak tidak ikut terhapus."""
    pusat, n = normal_bukaan(posisi[loop].astype(np.float64))
    kunci = {}
    wakil = np.empty(len(posisi), dtype=np.int64)
    for i, p in enumerate(np.round(posisi, 5)):
        wakil[i] = kunci.setdefault(tuple(p), len(kunci))
    tetangga = defaultdict(set)
    tri = indeks.reshape(-1, 3)
    for t in wakil[tri]:
        for u, v in ((t[0], t[1]), (t[1], t[2]), (t[2], t[0])):
            tetangga[u].add(v)
            tetangga[v].add(u)
    titik_wakil = np.zeros((len(kunci), 3))
    titik_wakil[wakil] = posisi

    def jarak(w):
        d = titik_wakil[w] - pusat
        t = d @ n
        return t, np.linalg.norm(d - t * n)

    area = set(wakil[loop])
    antre = list(area)
    while antre:
        w = antre.pop()
        for u in tetangga[w]:
            if u in area:
                continue
            t, rho = jarak(u)
            if t > -BATAS_LENGAN and rho < 0.12:
                area.add(u)
                antre.append(u)

    d = titik_wakil - pusat
    t_semua = d @ n
    di_area = np.zeros(len(kunci), dtype=bool)
    di_area[list(area)] = True
    w = wakil[tri]
    buang = di_area[w].all(1) & (t_semua[w] > -0.001).all(1)
    area_asli = np.flatnonzero(di_area[wakil])
    return tri[~buang].ravel(), {'pusat': pusat, 'n': n, 'area': area_asli}


def putar(v, sumbu, sudut):
    """Rodrigues: putar vektor-vektor v terhadap sumbu satuan."""
    k = sumbu / np.linalg.norm(sumbu)
    return v * np.cos(sudut) + np.cross(k, v) * np.sin(sudut) + np.outer(v @ k, k) * (1 - np.cos(sudut))


def buat_lengan(info, posisi, uv):
    """Tabung lengan dari sedikit di atas potongan kelim sampai pergelangan.
    Cincin pertama mengikuti lingkar lengan pendek (diukur per sudut) dan sedikit lebih besar,
    jadi menutupi tepi potongan; cincin berikutnya mengecil dan makin bulat."""
    pusat, n = info['pusat'], info['n']
    arah = n + np.array([np.sign(pusat[0]) * MIRING_KELUAR, 0, 0])
    arah /= np.linalg.norm(arah)

    e1 = np.cross(arah, [0.0, 0.0, 1.0])
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(arah, e1)

    titik = posisi[info['area']].astype(np.float64)
    d = titik - pusat
    t = d @ arah
    radial = d - np.outer(t, arah)
    rho = np.linalg.norm(radial, axis=1)
    sudut = np.arctan2(radial @ e2, radial @ e1)

    # Lingkar lengan di irisan T_AWAL: jari-jari terluar per sudut, celah diisi interpolasi.
    irisan = np.abs(t - T_AWAL) < 0.006
    bin_ = ((sudut[irisan] + np.pi) / (2 * np.pi) * JUMLAH_SUDUT).astype(int) % JUMLAH_SUDUT
    jari = np.full(JUMLAH_SUDUT, np.nan)
    uv_bin = np.zeros((JUMLAH_SUDUT, 2))
    idx_irisan = np.flatnonzero(irisan)
    for b in range(JUMLAH_SUDUT):
        m = bin_ == b
        if m.any():
            k = np.argmax(rho[irisan][m])
            jari[b] = rho[irisan][m][k]
            uv_bin[b] = uv[info['area'][idx_irisan[m][k]]]
    ada = ~np.isnan(jari)
    x = np.arange(JUMLAH_SUDUT)
    jari = np.interp(x, x[ada], jari[ada], period=JUMLAH_SUDUT)
    for kolom in range(2):
        uv_bin[:, kolom] = np.interp(x, x[ada], uv_bin[ada, kolom], period=JUMLAH_SUDUT)
    jari = (np.roll(jari, 1) + jari + np.roll(jari, -1)) / 3
    rata = jari.mean()

    th = (x + 0.5) / JUMLAH_SUDUT * 2 * np.pi - np.pi
    arah_radial = np.outer(np.cos(th), e1) + np.outer(np.sin(th), e2)

    cincin, uv_cincin = [], []
    for k in range(JUMLAH_CINCIN + 1):
        s = k / JUMLAH_CINCIN
        halus = s * s * (3 - 2 * s)
        r = (jari * (1 - halus) + rata * halus) * (1 + (SKALA_PERGELANGAN - 1) * s)
        r = r * (1 + PELEBARAN_PANGKAL * max(0.0, 1 - s * JUMLAH_CINCIN))
        jarak = T_AWAL + (PANJANG - T_AWAL) * s
        cincin.append(pusat + arah * jarak + arah_radial * r[:, None])
        uv_cincin.append(uv_bin + np.array([0, GESER_UV * s]))

    m = JUMLAH_SUDUT
    pos = np.vstack(cincin)
    uv_baru = np.vstack(uv_cincin)
    segitiga = []
    for k in range(JUMLAH_CINCIN):
        for i in range(m):
            a, b = k * m + i, k * m + (i + 1) % m
            c, d_ = a + m, b + m
            segitiga += [(a, c, b), (b, c, d_)]
    segitiga = np.array(segitiga)

    # Normal per vertex dari segitiga; dibalik kalau menghadap ke dalam lengan.
    normal = np.zeros_like(pos)
    p0, p1, p2 = pos[segitiga[:, 0]], pos[segitiga[:, 1]], pos[segitiga[:, 2]]
    nf = np.cross(p1 - p0, p2 - p0)
    for j in range(3):
        np.add.at(normal, segitiga[:, j], nf)
    keluar = pos - (pusat + np.outer((pos - pusat) @ arah, arah))
    if (normal * keluar).sum() < 0:
        normal = -normal
        segitiga = segitiga[:, [0, 2, 1]]
    normal /= np.linalg.norm(normal, axis=1, keepdims=True) + 1e-12
    return pos, normal, uv_baru, segitiga


def main():
    j, biner = baca_glb(SUMBER)
    prim = j['meshes'][0]['primitives'][0]
    posisi = accessor(j, biner, prim['attributes']['POSITION']).astype(np.float32)
    normal = accessor(j, biner, prim['attributes']['NORMAL']).astype(np.float32)
    uv = accessor(j, biner, prim['attributes']['TEXCOORD_0']).astype(np.float32)
    indeks = accessor(j, biner, prim['indices']).astype(np.uint32)

    # Dua bukaan lengan: loop tepi yang pusatnya jauh dari sumbu tengah (bukan leher/pinggang).
    def cari_lengan(idx):
        loops = [l for l in loop_tepi(posisi, idx) if len(l) > 20]
        hasil = [l for l in loops if abs(posisi[l].mean(0)[0]) > 0.15]
        assert len(hasil) == 2, f'bukaan lengan tidak ketemu ({len(hasil)})'
        return hasil

    lengan = []
    for loop in cari_lengan(indeks):
        indeks, info = buang_lipatan_kelim(posisi, indeks, loop)
        lengan.append(info)

    semua_pos, semua_nor, semua_uv, semua_idx = [posisi], [normal], [uv], [indeks]
    jumlah = len(posisi)
    for info in lengan:
        p, n, u, t = buat_lengan(info, posisi, uv)
        semua_pos.append(p.astype(np.float32))
        semua_nor.append(n.astype(np.float32))
        semua_uv.append(u.astype(np.float32))
        semua_idx.append((t + jumlah).astype(np.uint32).ravel())
        jumlah += len(p)

    pos = np.vstack(semua_pos)
    nor = np.vstack(semua_nor)
    uvs = np.vstack(semua_uv)
    idx = np.concatenate(semua_idx)
    idx = idx.astype(np.uint16 if jumlah < 65536 else np.uint32)

    # Buffer baru: atribut geometri + gambar tekstur asli.
    potongan, views = [], []

    def tambah(data, target=None):
        awal = sum(len(x) for x in potongan)
        raw = data.tobytes()
        potongan.append(raw + b'\0' * (-len(raw) % 4))
        view = {'buffer': 0, 'byteOffset': awal, 'byteLength': len(raw)}
        if target:
            view['target'] = target
        views.append(view)
        return len(views) - 1

    v_pos, v_nor, v_uv = tambah(pos, 34962), tambah(nor, 34962), tambah(uvs, 34962)
    v_idx = tambah(idx, 34963)
    for gambar in j['images']:
        bv = j['bufferViews'][gambar['bufferView']]
        gambar['bufferView'] = tambah(np.frombuffer(biner, dtype=np.uint8, count=bv['byteLength'], offset=bv.get('byteOffset', 0)))

    j['bufferViews'] = views
    j['accessors'] = [
        {'bufferView': v_pos, 'componentType': 5126, 'count': len(pos), 'type': 'VEC3', 'min': pos.min(0).tolist(), 'max': pos.max(0).tolist()},
        {'bufferView': v_nor, 'componentType': 5126, 'count': len(nor), 'type': 'VEC3'},
        {'bufferView': v_uv, 'componentType': 5126, 'count': len(uvs), 'type': 'VEC2'},
        {'bufferView': v_idx, 'componentType': 5123 if idx.dtype == np.uint16 else 5125, 'count': len(idx), 'type': 'SCALAR'},
    ]
    prim['attributes'] = {'POSITION': 0, 'NORMAL': 1, 'TEXCOORD_0': 2}
    prim['indices'] = 3
    j['nodes'][0]['name'] = 'T_Shirt_long'
    j['asset']['generator'] = 'PAS Production, scripts/buat_kaos_lengan_panjang.py (dari shirt_baked.glb)'

    bin_data = b''.join(potongan)
    j['buffers'] = [{'byteLength': len(bin_data)}]
    teks = json.dumps(j, separators=(',', ':')).encode()
    teks += b' ' * (-len(teks) % 4)
    total = 12 + 8 + len(teks) + 8 + len(bin_data)
    TUJUAN.write_bytes(
        struct.pack('<4sII', b'glTF', 2, total)
        + struct.pack('<I4s', len(teks), b'JSON') + teks
        + struct.pack('<I4s', len(bin_data), b'BIN\0') + bin_data
    )
    print(f'{TUJUAN.name}: {len(pos)} vertex, {len(idx) // 3} segitiga, {total / 1024:.0f} KB')


if __name__ == '__main__':
    main()
