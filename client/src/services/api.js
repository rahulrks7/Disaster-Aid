import axios from 'axios';
let accessToken = null;
let refreshPromise = null;
export const setAccessToken = (token) => { accessToken = token || null; };
const csrfToken = () => document.cookie.split('; ').find(v => v.startsWith('csrf_token='))?.split('=').slice(1).join('');
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1', headers: { 'Content-Type': 'application/json' }, withCredentials: true });
api.interceptors.request.use(config => { if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`; if (config.url?.includes('/auth/refresh')) config.headers['X-CSRF-Token'] = csrfToken(); return config; });
api.interceptors.response.use(r => r, async error => {
  const request = error.config;
  if (error.response?.status !== 401 || request?._retried || request?.url?.includes('/auth/refresh') || request?.url?.includes('/auth/login') || request?.url?.includes('/auth/register')) return Promise.reject(error);
  request._retried = true;
  try {
    if (!refreshPromise) refreshPromise = api.post('/auth/refresh').then(r => { setAccessToken(r.data.token); window.dispatchEvent(new CustomEvent('auth:refreshed', { detail: r.data })); return r.data; }).finally(() => { refreshPromise = null; });
    await refreshPromise; request.headers.Authorization = `Bearer ${accessToken}`; return api(request);
  } catch (e) { setAccessToken(null); window.dispatchEvent(new Event('auth:expired')); return Promise.reject(e); }
});
export default api;
