// Semua panggilan ke backend Laravel lewat sini. Saat dev, Vite meneruskan /api dan /storage ke php artisan serve.
const BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const KUNCI_SESI = 'pas-sesi';

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export function bacaSesi() {
  try {
    return JSON.parse(localStorage.getItem(KUNCI_SESI)) || { token: null, user: null };
  } catch {
    return { token: null, user: null };
  }
}

export function tulisSesi(sesi) {
  if (sesi?.token) localStorage.setItem(KUNCI_SESI, JSON.stringify(sesi));
  else localStorage.removeItem(KUNCI_SESI);
}

let saatTidakSah = () => {};
export function aturSaatTidakSah(fn) {
  saatTidakSah = fn;
}

async function kirim(method, path, { body, query, mentah = false } = {}) {
  const url = new URL(BASE_URL + path, window.location.origin);
  Object.entries(query || {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, v);
  });

  const headers = { Accept: 'application/json' };
  const { token } = bacaSesi();
  if (token) headers.Authorization = `Bearer ${token}`;

  let payload = body;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    payload = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(url, { method, headers, body: payload });
  } catch {
    throw new ApiError('Server tidak bisa dihubungi. Pastikan backend Laravel sedang jalan.', 0);
  }

  if (res.status === 401 && token) saatTidakSah();

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    const pertama = Object.values(data.errors || {})[0]?.[0];
    throw new ApiError(pertama || data.message || `Permintaan gagal (${res.status}).`, res.status, data.errors || {});
  }

  if (mentah) return res;
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  get: (path, query) => kirim('GET', path, { query }),
  post: (path, body) => kirim('POST', path, { body }),
  put: (path, body) => kirim('PUT', path, { body }),
  delete: (path) => kirim('DELETE', path),
  blob: async (path) => (await kirim('GET', path, { mentah: true })).blob(),
};

// URL file dari Storage Laravel dibuat relatif supaya lewat proxy yang sama (three.js butuh gambar satu origin).
export function urlAset(url) {
  if (!url) return null;
  const i = url.indexOf('/storage/');
  return i >= 0 ? url.slice(i) : url;
}

// Bukti transfer ada di disk privat, jadi harus diambil pakai token lalu dibuka sebagai blob.
export async function bukaBuktiTransfer(pembayaranId) {
  const tab = window.open('', '_blank');
  try {
    const blob = await api.blob(`/pembayaran/${pembayaranId}/bukti`);
    const url = URL.createObjectURL(blob);
    if (tab) tab.location.href = url;
    else window.open(url, '_blank');
  } catch (err) {
    tab?.close();
    alert(err.message);
  }
}
