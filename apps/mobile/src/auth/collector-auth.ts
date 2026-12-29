import type { ServerAddress } from '@car-can-collector/domain/server-address';
import type { SignInFailureReason } from '@car-can-collector/domain/sign-in';

export type SignInResult = { ok: true; token: string } | { ok: false; reason: SignInFailureReason };

export type CollectorSessionState = 'active' | 'expired' | 'unreachable';

const APP_ORIGIN = 'car-can-dashboard://';

const AUTH_REQUEST_TIMEOUT_MS = 10_000;

const authRequestHeaders = { 'content-type': 'application/json', origin: APP_ORIGIN };

function bearer(token: string): HeadersInit {
  return { ...authRequestHeaders, authorization: `Bearer ${token}` };
}

async function requestCollectorAuth(
  server: ServerAddress,
  path: string,
  init: RequestInit
): Promise<{ response: Response; body: unknown } | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AUTH_REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${server}/auth${path}`, {
      ...init,
      credentials: 'omit',
      signal: controller.signal,
    });
    const body: unknown = await response.json().catch(() => undefined);
    return { response, body };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function signIn(server: ServerAddress, email: string, password: string): Promise<SignInResult> {
  const answer = await requestCollectorAuth(server, '/sign-in/email', {
    method: 'POST',
    headers: authRequestHeaders,
    body: JSON.stringify({ email, password }),
  });

  const token = answer?.response.headers.get('set-auth-token');
  if (answer?.response.ok && token) return { ok: true, token };
  if (answer?.response.status === 401) return { ok: false, reason: 'invalid' };
  if (answer?.response.status === 429) return { ok: false, reason: 'locked' };
  return { ok: false, reason: 'unavailable' };
}

export async function signOut(server: ServerAddress, token: string): Promise<void> {
  await requestCollectorAuth(server, '/sign-out', { method: 'POST', headers: bearer(token), body: '{}' });
}

export async function collectorSessionState(server: ServerAddress, token: string): Promise<CollectorSessionState> {
  const answer = await requestCollectorAuth(server, '/get-session', { headers: bearer(token) });
  if (!answer?.response.ok || answer.body === undefined) return 'unreachable';
  return answer.body === null ? 'expired' : 'active';
}

export async function isCollectorServer(server: ServerAddress): Promise<boolean> {
  const answer = await requestCollectorAuth(server, '/get-session', { headers: authRequestHeaders });
  return answer?.response.status === 200 && answer.body === null;
}
