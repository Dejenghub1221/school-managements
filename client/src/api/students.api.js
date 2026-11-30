import { request } from './http.js';

export const studentsApi = {
  getAll: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/students${qs ? '?' + qs : ''}`);
  },
  getById: (id) => request(`/students/${id}`),
  create: (data) => request('/students', { method: 'POST', body: data }),
  update: (id, data) => request(`/students/${id}`, { method: 'PUT', body: data }),
  delete: (id) => request(`/students/${id}`, { method: 'DELETE' }),
  getFeeStructure: (classId) => request(`/students/fee-structure?classId=${encodeURIComponent(classId || '')}`),
  registerWithFee: (data) => request('/students/register-with-fee', { method: 'POST', body: data }),
  getPayments: (studentId) => request(`/students/${studentId}/payments`),
  retryPayment: (studentId, data) => request(`/students/${studentId}/retry-payment`, { method: 'POST', body: data })
};

export default studentsApi;

