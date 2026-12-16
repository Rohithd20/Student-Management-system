import api, { saveToken, clearToken } from './api';

export async function login(identifier, password, remember) {
  const { data } = await api.post('/auth/login', { identifier, password, remember });
  saveToken(data.token, remember);
  return data.user;
}

export async function logout() {
  try { await api.post('/auth/logout'); } catch { /* token is cleared regardless */ }
  clearToken();
}

export async function getProfile() {
  const { data } = await api.get('/auth/profile');
  return data.user;
}
