import { API_URL, BACKEND_API_URL } from './config';
import { clearAuth, getToken } from './auth';
import { defaultAlbums, defaultPhysicalStoreConfig, defaultSiteContent } from './defaults';
import type { Album, PhysicalPhotoItem, PhysicalStoreConfig, SiteContent } from './types';

async function fetchJsonWithTimeout<T>(url: string, timeoutMs = 4500): Promise<T | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchSiteContentSSR(): Promise<SiteContent> {
  const data = await fetchJsonWithTimeout<SiteContent>(`${BACKEND_API_URL}/site-content`);
  return data ? { ...defaultSiteContent, ...data } : { ...defaultSiteContent };
}

export async function fetchAlbumsSSR(): Promise<Album[]> {
  const data = await fetchJsonWithTimeout<Album[]>(`${BACKEND_API_URL}/albums`);
  if (data && Array.isArray(data) && data.length > 0) {
    return data;
  }
  return defaultAlbums;
}

export async function fetchAlbumByIdSSR(id: string): Promise<Album | null> {
  const data = await fetchJsonWithTimeout<Album>(`${BACKEND_API_URL}/albums/${encodeURIComponent(id)}`);
  if (data && data.id) return data;
  const fallback = defaultAlbums.find(
    a => a.id.toLowerCase() === id.toLowerCase() || (a.name || '').toLowerCase() === id.toLowerCase()
  );
  return fallback || null;
}

export async function fetchPhysicalStoreConfigSSR(): Promise<PhysicalStoreConfig> {
  const data = await fetchJsonWithTimeout<PhysicalStoreConfig>(`${BACKEND_API_URL}/physical-store/config`);
  return data ? { ...defaultPhysicalStoreConfig, ...data } : { ...defaultPhysicalStoreConfig };
}

export async function fetchPhysicalPhotosSSR(): Promise<PhysicalPhotoItem[]> {
  const data = await fetchJsonWithTimeout<PhysicalPhotoItem[]>(`${BACKEND_API_URL}/physical-photos`);
  return Array.isArray(data) ? data : [];
}

/**
 * Authenticated client-side API fetch helper (JSON or FormData).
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
