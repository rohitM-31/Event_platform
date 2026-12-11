import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_URL || '/api';
export const TOKEN_KEY = 'eventify_auth';

export const http = axios.create({ baseURL: API_BASE });

// Login / sign-up requests don't send the saved token, and a 401 from them
// ("invalid email or password") must not log anyone out or redirect.
const AUTH_ENDPOINTS = ['/auth/login', '/auth/signup', '/admin/login'];

// Attach the saved JWT to every other request.
http.interceptors.request.use((config) => {
  if (AUTH_ENDPOINTS.includes(config.url)) return config;
  const saved = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null');
  if (saved?.token) config.headers.Authorization = `Bearer ${saved.token}`;
  return config;
});

// If the saved token expired, clear it and send the user to the right login page.
http.interceptors.response.use(
  (response) => response,
  (error) => {
    const hadToken = Boolean(error.config?.headers?.Authorization);
    const isAuthRequest = AUTH_ENDPOINTS.includes(error.config?.url);
    if (error.response?.status === 401 && hadToken && !isAuthRequest) {
      const saved = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null');
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = saved?.role === 'admin' ? '/admin/login' : '/login';
    }
    return Promise.reject(error);
  },
);

/** A readable message from any API error. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.message === 'Network Error') return 'Cannot reach the server. Check your connection.';
  return fallback;
}

/** Field errors ({ field: message }) from a 400 response. */
export const getFieldErrors = (error) => error?.response?.data?.errors || {};

/** Uploaded files are stored as "/uploads/x.jpg"; prefix the API origin if the API is on another domain. */
export function assetUrl(path) {
  if (!path || !path.startsWith('/uploads/')) return path || '';
  if (API_BASE.startsWith('http')) return new URL(API_BASE).origin + path;
  return path;
}
