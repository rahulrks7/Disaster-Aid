import api, { setAccessToken } from './api';
export const authService = {
  login: async credentials => { const { data } = await api.post('/auth/login', credentials); setAccessToken(data.token); return data; },
  register: async form => (await api.post('/auth/register', form)).data,
  refresh: async () => { const { data } = await api.post('/auth/refresh'); setAccessToken(data.token); return data; },
  getMe: async () => (await api.get('/auth/me')).data,
  updateProfile: async form => (await api.patch('/auth/profile', form)).data,
  logout: async () => { try { await api.post('/auth/logout'); } finally { setAccessToken(null); } },
  logoutAll: async () => { try { await api.post('/auth/logout-all'); } finally { setAccessToken(null); } },
};
