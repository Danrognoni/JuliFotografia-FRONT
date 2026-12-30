import { API_URL } from './config';
import { clearAuth, getToken } from './auth';

/**
 * Lightweight client-side authenticated API fetch helper (~0.5kB gzipped).
 * All calls go same-origin to /api/* handled natively by Cloudflare Workers + D1.
 */
export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_URL}${path.startsWith('/') ? path : '/' + path}`;
  const headers = new Headers(options.headers || {});
  const token = getToken();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (options.body instanceof FormData) {
    headers.delete('Content-Type');
  } else if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401 && !url.includes('/auth/login')) {
    clearAuth();
    throw new Error('Sesión expirada. Volvé a iniciar sesión.');
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const text = await res.text();
  let parsed: any = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }

  if (!res.ok) {
    const msg =
      (parsed && typeof parsed === 'object' && (parsed.message || parsed.error)) ||
      `Error HTTP ${res.status}`;
    throw new Error(msg);
  }

  return parsed as T;
}
