// Thin Fetch wrapper: attaches the access token, and silently refreshes it once on a 401
const BASE = import.meta.env.VITE_API_URL || '/api';

let accessToken = null;
let onAuthFail = () => {};
let refreshing = null;

export const setAccessToken = (t) => { accessToken = t; };
export const setAuthFailHandler = (fn) => { onAuthFail = fn; };

export async function refreshSession() {
  const res = await fetch(`${BASE}/auth/refresh`, { method: 'POST', credentials: 'include' });
  if (!res.ok) throw new Error('No active session');
  const data = await res.json();
  accessToken = data.accessToken;
  return data;
}

export async function api(path, { method = 'GET', body, blob = false } = {}) {
  const send = () =>
    fetch(`${BASE}${path}`, {
      method,
      credentials: 'include',
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

  let res = await send();

  if (res.status === 401 && !path.startsWith('/auth/')) {
    try {
      refreshing = refreshing || refreshSession().finally(() => { refreshing = null; });
      await refreshing;
      res = await send();
    } catch {
      onAuthFail();
      throw new Error('Your session expired. Please log in again.');
    }
  }

  if (blob) {
    if (!res.ok) throw new Error('Download failed');
    return res.blob();
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || 'Something went wrong');
    err.details = data.details;
    throw err;
  }
  return data;
}
