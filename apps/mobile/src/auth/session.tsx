import { parseServerAddress, type ServerAddress } from '@car-can-collector/domain/server-address';
import type { SignInFailureReason } from '@car-can-collector/domain/sign-in';
import * as SecureStore from 'expo-secure-store';
import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import {
  collectorSessionState,
  isCollectorServer,
  signIn as requestSignIn,
  signOut as requestSignOut,
} from '@/auth/collector-auth';

const SERVER_KEY = 'server_url';
const TOKEN_KEY = 'collector_token';

export type Session =
  | { status: 'noServer' }
  | { status: 'signedOut'; server: ServerAddress }
  | { status: 'signedIn'; server: ServerAddress; token: string };

interface SessionContextValue {
  session: Session;
  connectServer: (address: ServerAddress, signal: AbortSignal) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<SignInFailureReason | null>;
  signOut: () => void;
  expireSession: (token: string) => void;
}

const SessionContext = createContext<SessionContextValue | null>(null);

function eraseStoredToken() {
  if (SecureStore.getItem(TOKEN_KEY)) SecureStore.setItem(TOKEN_KEY, '');
}

function tryStorageUpdate(update: () => void): boolean {
  try {
    update();
    return true;
  } catch {
    return false;
  }
}

function storedSession(): Session {
  const stored = parseServerAddress(SecureStore.getItem(SERVER_KEY) ?? '', { allowsHttp: __DEV__ });
  if (!stored.ok) return { status: 'noServer' };

  const server = stored.address;
  const token = SecureStore.getItem(TOKEN_KEY);
  return token ? { status: 'signedIn', server, token } : { status: 'signedOut', server };
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState(storedSession);
  const latestSession = useRef(session);

  const changeSession = useCallback((next: Session) => {
    latestSession.current = next;
    setSession(next);
  }, []);

  const connectServer = useCallback(
    async (address: ServerAddress, signal: AbortSignal) => {
      const { current } = latestSession;
      if (current.status !== 'noServer' && current.server === address) return true;

      const isCollector = await isCollectorServer(address);
      if (!isCollector || signal.aborted) return false;

      const { current: previous } = latestSession;
      const isSaved = tryStorageUpdate(() => {
        eraseStoredToken();
        SecureStore.setItem(SERVER_KEY, address);
      });
      if (!isSaved) return false;

      changeSession({ status: 'signedOut', server: address });
      if (previous.status === 'signedIn') void requestSignOut(previous.server, previous.token);
      return true;
    },
    [changeSession]
  );

  const signIn = useCallback(
    async (email: string, password: string) => {
      const { current: signedOut } = latestSession;
      if (signedOut.status !== 'signedOut') return null;

      const result = await requestSignIn(signedOut.server, email, password);
      if (latestSession.current !== signedOut) {
        if (result.ok) void requestSignOut(signedOut.server, result.token);
        return null;
      }
      if (!result.ok) return result.reason;

      SecureStore.setItem(TOKEN_KEY, result.token);
      changeSession({ status: 'signedIn', server: signedOut.server, token: result.token });
      return null;
    },
    [changeSession]
  );

  const expireSession = useCallback(
    (token: string) => {
      const { current } = latestSession;
      if (current.status !== 'signedIn' || current.token !== token) return;
      changeSession({ status: 'signedOut', server: current.server });
      tryStorageUpdate(eraseStoredToken);
    },
    [changeSession]
  );

  const signOut = useCallback(() => {
    const { current } = latestSession;
    if (current.status !== 'signedIn') return;
    expireSession(current.token);
    void requestSignOut(current.server, current.token);
  }, [expireSession]);

  useEffect(() => {
    if (session.status !== 'signedIn') return;
    void collectorSessionState(session.server, session.token).then((state) => {
      if (state === 'expired') expireSession(session.token);
    });
  }, [session, expireSession]);

  const value = useMemo(
    () => ({ session, connectServer, signIn, signOut, expireSession }),
    [session, connectServer, signIn, signOut, expireSession]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error('useSession 은 SessionProvider 안에서만 쓸 수 있습니다.');
  return value;
}
