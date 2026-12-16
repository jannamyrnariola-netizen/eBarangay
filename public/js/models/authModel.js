import { api } from '../api.js';

export async function getCurrentUser() {
  try {
    return await api('/auth/me');
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export const login = (credentials) => api('/auth/login', { method: 'POST', body: credentials });
export const register = (details) => api('/auth/register', { method: 'POST', body: details });
export const logout = () => api('/auth/logout', { method: 'POST' });

export const homeFor = (user) => (user?.role === 'staff' ? 'staff.html' : 'my-requests.html');
