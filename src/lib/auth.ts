import { ADMIN_EMAIL } from './config';
import type { AuthResponse } from './types';

const TOKEN_KEY = 'dennis_jwt_token';
const USER_KEY = 'dennis_user_info';
const AUTH_EVENT = 'juli:auth-change';

function parseJwtPayload(token: string): { exp?: number; sub?: string; role?: string } | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = atob(base64);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    const payload = parseJwtPayload(token);
    if (!payload || (payload.exp && payload.exp * 1000 <= Date.now())) {
      clearAuth();
      return null;
    }
    return token;
  } catch {
    return null;
  }
}

export function getStoredUser(): AuthResponse | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthResponse) : null;
  } catch {
    return null;
  }
}

export function isAdminAuthenticated(): boolean {
  const token = getToken();
  if (!token) return false;
  const user = getStoredUser();
  if (!user) return false;
  const emailOk = (user.email || '').toLowerCase() === ADMIN_EMAIL;
  const roleOk = user.role === 'ROLE_ADMIN' || user.role === 'ADMIN';
  return emailOk && roleOk;
}

export function saveAuth(auth: AuthResponse): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(TOKEN_KEY, auth.token);
  window.localStorage.setItem(USER_KEY, JSON.stringify(auth));
  window.dispatchEvent(new CustomEvent(AUTH_EVENT, { detail: { isAdmin: isAdminAuthenticated(), user: auth } }));
}

export function clearAuth(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
  window.dispatchEvent(new CustomEvent(AUTH_EVENT, { detail: { isAdmin: false, user: null } }));
}

export function onAuthChange(cb: (isAdmin: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => cb(isAdminAuthenticated());
  window.addEventListener(AUTH_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(AUTH_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
}
