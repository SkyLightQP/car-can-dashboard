import type { SignInFailureReason } from '@car-can-collector/domain/sign-in';
import * as SecureStore from 'expo-secure-store';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { collectorSessionState, signIn as requestSignIn, signOut as requestSignOut } from '@/auth/collector-auth';

const TOKEN_KEY = 'collector_token';

export type Session = { status: 'signedOut' } | { status: 'signedIn'; token: string };

interface SessionContextValue {
  session: Session;
  signIn: (email: string, password: string) => Promise<SignInFailureReason | null>;
  signOut: () => Promise<void>;
  expireSession: (token: string) => void;
}

const signedOut: Session = { status: 'signedOut' };

const SessionContext = createContext<SessionContextValue | null>(null);

function storedSession(): Session {
  const token = SecureStore.getItem(TOKEN_KEY);
  return token ? { status: 'signedIn', token } : signedOut;
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(storedSession);
  const signedInToken = session.status === 'signedIn' ? session.token : null;

  const expireSession = useCallback((token: string) => {
    if (SecureStore.getItem(TOKEN_KEY) !== token) return;
    void SecureStore.deleteItemAsync(TOKEN_KEY);
    setSession(signedOut);
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const result = await requestSignIn(email, password);
    if (!result.ok) return result.reason;
    SecureStore.setItem(TOKEN_KEY, result.token);
    setSession({ status: 'signedIn', token: result.token });
    return null;
  }, []);

  const signOut = useCallback(async () => {
    if (!signedInToken) return;
    await requestSignOut(signedInToken);
    expireSession(signedInToken);
  }, [signedInToken, expireSession]);

  useEffect(() => {
    if (!signedInToken) return;
    void collectorSessionState(signedInToken).then((state) => {
      if (state === 'expired') expireSession(signedInToken);
    });
  }, [signedInToken, expireSession]);

  const value = useMemo(() => ({ session, signIn, signOut, expireSession }), [session, signIn, signOut, expireSession]);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession 은 SessionProvider 안에서만 쓸 수 있습니다.');
  return value;
}
