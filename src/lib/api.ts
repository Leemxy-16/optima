/**
 * Authenticated API helper.
 *
 * Every /api/ai/* call goes through here so the current Firebase user's ID
 * token is attached as a Bearer token. The Express backend verifies it with
 * firebase-admin (see server.ts). Guests send no token; in production the
 * backend answers 401 and the UI surfaces its existing error/fallback copy.
 * No secrets live here — an ID token is short-lived and user-scoped.
 */
import { auth } from './firebase';

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers ?? {});
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }
  const current = auth.currentUser;
  if (current) {
    try {
      const token = await current.getIdToken();
      headers.set('Authorization', `Bearer ${token}`);
    } catch {
      /* Token refresh failed; let the backend return 401 rather than crash. */
    }
  }
  return fetch(path, { ...init, headers });
}
