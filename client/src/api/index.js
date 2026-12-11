import { http } from './http';

// One place for every API call, grouped by area. Each function returns response.data.
const data = (promise) => promise.then((res) => res.data);

export const authApi = {
  signup: (formData) => data(http.post('/auth/signup', formData)),
  login: (body) => data(http.post('/auth/login', body)),
  me: () => data(http.get('/auth/me')),
};

export const dashboardApi = {
  get: () => data(http.get('/dashboard')),
};

export const eventApi = {
  list: (params) => data(http.get('/events', { params })),
  create: (body) => data(http.post('/events', body)),
  get: (id) => data(http.get(`/events/${id}`)),
  updateDetails: (id, body) => data(http.put(`/events/${id}`, body)),
  updateLanding: (id, body) => data(http.put(`/events/${id}/landing`, body)),
  updateForm: (id, body) => data(http.put(`/events/${id}/form`, body)),
  updateTickets: (id, body) => data(http.put(`/events/${id}/tickets`, body)),
  setStatus: (id, action) => data(http.patch(`/events/${id}/status`, { action })),
  remove: (id) => data(http.delete(`/events/${id}`)),
  stats: (id) => data(http.get(`/events/${id}/stats`)),
  registrations: (id, params) => data(http.get(`/events/${id}/registrations`, { params })),
  registration: (id, registrationId) => data(http.get(`/events/${id}/registrations/${registrationId}`)),
  exportCsv: (id, params) => http.get(`/events/${id}/registrations/export`, { params, responseType: 'blob' }),
};

export const publicApi = {
  getEvent: (slug) => data(http.get(`/public/events/${slug}`)),
  register: (slug, body) => data(http.post(`/public/events/${slug}/register`, body)),
  report: (slug, reason) => data(http.post(`/public/events/${slug}/report`, { reason })),
  getTicket: (registrationId) => data(http.get(`/public/registrations/${registrationId}`)),
};

export const adminApi = {
  login: (body) => data(http.post('/admin/login', body)),
  stats: () => data(http.get('/admin/stats')),
  organizations: () => data(http.get('/admin/organizations')),
  setOrganizationStatus: (id, isActive) => data(http.patch(`/admin/organizations/${id}/status`, { isActive })),
  events: (params) => data(http.get('/admin/events', { params })),
  setTakedown: (id, takenDown, reason) => data(http.patch(`/admin/events/${id}/takedown`, { takenDown, reason })),
};

/** Uploads one image and returns its URL. */
export async function uploadImage(file) {
  const form = new FormData();
  form.append('file', file);
  const res = await http.post('/uploads', form);
  return res.data.url;
}
