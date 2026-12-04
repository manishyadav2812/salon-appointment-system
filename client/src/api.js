import { demoRequest } from './demoApi';

// Demo mode (the GitHub Pages build) swaps the real API for an in-browser sample-data version.
export const DEMO = import.meta.env.VITE_DEMO === 'true';
export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const TOKEN_KEY = 'salon_admin_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => (token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY));

async function send(url, options, token) {
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.error || 'Something went wrong.');
    error.status = response.status;
    throw error;
  }
  return data;
}

/** Sends the admin token if there is one, returns JSON, throws on API errors. */
export async function request(url, options = {}) {
  const token = getToken();
  try {
    return DEMO ? await demoRequest(url, options, token) : await send(url, options, token);
  } catch (error) {
    if (error.status === 401 && token) {
      setToken(null);
      window.dispatchEvent(new Event('auth-expired'));
    }
    throw error;
  }
}
