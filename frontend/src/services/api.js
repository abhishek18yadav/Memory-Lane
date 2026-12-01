/**
 * Axios instance used for every API call.
 * - Sends the httpOnly auth cookie (withCredentials)
 * - Also attaches the JWT as a Bearer token when we have one in localStorage
 */
import axios from 'axios';

const TOKEN_KEY = 'memorylane_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => token && localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** SWR fetcher */
export const fetcher = (url) => api.get(url).then((res) => res.data);

/** Turns any Axios error into a friendly message. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) return error.response.data.message;
  if (error?.request && !error.response) return 'Cannot reach the server. Is the backend running?';
  return fallback;
}

export default api;
