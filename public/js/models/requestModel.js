import { api } from '../api.js';

export const getTypes = () => api('/request-types');
export const createRequest = (data) => api('/requests', { method: 'POST', body: data });
export const listMine = () => api('/requests/mine');
export const cancelRequest = (id) => api(`/requests/${id}/cancel`, { method: 'PATCH' });

export const getStats = () => api('/requests/stats');
export function listAll({ status = '', q = '' } = {}) {
  const params = new URLSearchParams();
  if (status) params.set('status', status);
  if (q) params.set('q', q);
  const query = params.toString();
  return api(`/requests${query ? `?${query}` : ''}`);
}
export const updateStatus = (id, status, rejectionReason = '') =>
  api(`/requests/${id}/status`, { method: 'PATCH', body: { status, rejectionReason } });
