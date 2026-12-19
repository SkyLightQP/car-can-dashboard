import type { SignInFailureReason } from '@car-can-collector/domain/sign-in';

import { env } from '@/env';

export type SignInResult = { ok: true; token: string } | { ok: false; reason: SignInFailureReason };

export type CollectorSessionState = 'active' | 'expired' | 'unreachable';

const AUTH_REQUEST_TIMEOUT_MS = 10_000;

const authRequestHeaders = { 'content-type': 'application/json', origin: env.appOrigin };

function bearer(token: string): HeadersInit {
  return { ...authRequestHeaders, authorization: `Bearer ${token}` };
}

async function requestCollectorAuth(path: string, init: RequestInit): Promise<Response | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AUTH_REQUEST_TIMEOUT_MS);
  try {
    return await fetch(`${env.collectorAuthUrl}${path}`, { ...init, signal: controller.signal });
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

export async function signIn(email: string, password: string): Promise<SignInResult> {
  const response = await requestCollectorAuth('/sign-in/email', {
    method: 'POST',
    headers: authRequestHeaders,
    body: JSON.stringify({ email, password }),
  });

  const token = response?.headers.get('set-auth-token');
  if (response?.ok && token) return { ok: true, token };
  if (response?.status === 401) return { ok: false, reason: 'invalid' };
  return { ok: false, reason: 'unavailable' };
}

export async function signOut(token: string): Promise<void> {
  await requestCollectorAuth('/sign-out', { method: 'POST', headers: bearer(token), body: '{}' });
}

export async function collectorSessionState(token: string): Promise<CollectorSessionState> {
  const response = await requestCollectorAuth('/get-session', { headers: bearer(token) });
  if (!response?.ok) return 'unreachable';
  const body: unknown = await response.json().catch(() => undefined);
  if (body === undefined) return 'unreachable';
  return body === null ? 'expired' : 'active';
}
