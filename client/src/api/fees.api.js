import { request } from './http.js';

export const feesApi = {
  getPayments: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/payments${qs ? '?' + qs : ''}`);
  },
  recordPayment: (data) => request('/payments', { method: 'POST', body: data }),
  getReceipt: (paymentId) => request(`/payments/receipt/${paymentId}`),
  getStructure: (classId) => request(`/students/fee-structure?classId=${encodeURIComponent(classId || '')}`),
  requestDiscount: (data) => request('/fee-discounts', { method: 'POST', body: data }),
  approveDiscount: (id, status) => request(`/fee-discounts/${id}/status`, { method: 'PUT', body: { status } })
};

export default feesApi;

