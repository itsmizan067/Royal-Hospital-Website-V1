const API_BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

export const api = {
  getHospitalInfo: () => request('/hospital'),
  getDoctors: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/doctors${query ? `?${query}` : ''}`);
  },
  getDoctor: (slug) => request(`/doctors/${slug}`),
  getServices: () => request('/services'),
  getService: (slug) => request(`/services/${slug}`),
  getJournal: () => request('/journal'),
  getArticle: (slug) => request(`/journal/${slug}`),
  createAppointment: (payload) =>
    request('/appointments', { method: 'POST', body: JSON.stringify(payload) }),
  getAppointment: (reference) => request(`/appointments/${encodeURIComponent(reference)}`),
  updateAppointment: (reference, payload) =>
    request(`/appointments/${encodeURIComponent(reference)}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  createInquiry: (payload) =>
    request('/inquiries', { method: 'POST', body: JSON.stringify(payload) }),
};
