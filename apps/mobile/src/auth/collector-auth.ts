import type { SignInFailureReason } from '@car-can-collector/domain/sign-in';

import { env } from '@/env';

export type SignInResult = { ok: true; token: string } | { ok: false; reason: SignInFailureReason };

export type CollectorSessionState = 'active' | 'expired' | 'unreachable';

const authRequestHeaders = { 'content-type': 'application/json', origin: env.appOrigin };

function bearer(token: string): HeadersInit {
  return { ...authRequestHeaders, authorization: `Bearer ${token}` };
}

export async function signIn(email: string, password: string): Promise<SignInResult> {
  const response = await fetch(`${env.collectorAuthUrl}/sign-in/email`, {
    method: 'POST',
    headers: authRequestHeaders,
    body: JSON.stringify({ email, password }),
  }).catch(() => null);

  const token = response?.headers.get('set-auth-token');
  if (response?.ok && token) return { ok: true, token };
  if (response?.status === 401) return { ok: false, reason: 'invalid' };
  return { ok: false, reason: 'unavailable' };
}

export async function signOut(token: string): Promise<void> {
  await fetch(`${env.collectorAuthUrl}/sign-out`, { method: 'POST', headers: bearer(token), body: '{}' }).catch(
    () => null
  );
}

export async function collectorSessionState(token: string): Promise<CollectorSessionState> {
  const response = await fetch(`${env.collectorAuthUrl}/get-session`, { headers: bearer(token) }).catch(() => null);
  if (!response?.ok) return 'unreachable';
  return (await response.json()) === null ? 'expired' : 'active';
}
