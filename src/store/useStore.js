import { create } from 'zustand';
import { api, bacaSesi, tulisSesi, aturSaatTidakSah } from '../lib/api';

// Data lama versi demo (user, pesanan, desain, token Fonnte/Gemini) dulu disimpan di browser. Sekarang semuanya di backend.
['pas-production-storage', 'pas_fonnte_token', 'pas_fonnte_admin_phone', 'pas_fonnte_settings', 'pas_gemini_api_key', 'pas_gemini_model']
  .forEach((k) => localStorage.removeItem(k));

const sesiAwal = bacaSesi();

export const useStore = create((set, get) => ({
  token: sesiAwal.token,
  currentUser: sesiAwal.user,

  simpanSesi: (token, user) => {
    tulisSesi({ token, user });
    set({ token, currentUser: user });
  },

  perbaruiUser: (user) => {
    tulisSesi({ token: get().token, user });
    set({ currentUser: user });
  },

  login: async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    get().simpanSesi(res.token, res.user);
    return res.user;
  },

  register: async (data) => {
    const res = await api.post('/auth/register', data);
    get().simpanSesi(res.token, res.user);
    return res.user;
  },

  // Token di server tetap dicabut walau permintaannya gagal di sisi jaringan; sesi lokal selalu dibersihkan.
  logout: async () => {
    if (get().token) await api.post('/auth/logout').catch(() => {});
    tulisSesi(null);
    set({ token: null, currentUser: null });
  },

  // Dipanggil saat aplikasi dibuka: status akun (aktif/nonaktif, role) bisa berubah sejak terakhir login.
  segarkanUser: async () => {
    if (!get().token) return;
    try {
      const res = await api.get('/auth/me');
      get().perbaruiUser(res.data);
    } catch {
      // 401 sudah ditangani aturSaatTidakSah; galat jaringan dibiarkan supaya sesi lokal tetap dipakai.
    }
  },
}));

aturSaatTidakSah(() => {
  tulisSesi(null);
  useStore.setState({ token: null, currentUser: null });
});
