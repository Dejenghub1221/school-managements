import { request } from './http.js';

export const authApi = {
  login: (credentials) => request('/login', { method: 'POST', body: credentials }),
  forgotPassword: (email) => request('/forgot-password', { method: 'POST', body: { email } }),
  getProfile: () => request('/profile'),
  updateProfile: (data) => request('/profile', { method: 'PUT', body: data }),
  changePassword: (data) => request('/profile/change-password', { method: 'POST', body: data }),
  getSessions: () => request('/profile/sessions'),
  revokeSession: (id) => request(`/profile/sessions/${id}`, { method: 'DELETE' }),
  revokeAllSessions: () => request('/profile/sessions/revoke-all', { method: 'POST' })
};

export default authApi;

