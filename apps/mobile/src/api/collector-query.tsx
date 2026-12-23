import { kstToday } from '@car-can-collector/domain/datetime';
import type { ServerAddress } from '@car-can-collector/domain/server-address';
import type { AppRouter } from '@car-can-collector/trpc';
import {
  focusManager,
  MutationCache,
  onlineManager,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { TRPCClientError } from '@trpc/client';
import { createTRPCContext } from '@trpc/tanstack-react-query';
import * as Network from 'expo-network';
import { useFocusEffect } from 'expo-router';
import { type ReactNode, useCallback, useState } from 'react';
import { AppState } from 'react-native';

import { createCollectorClient } from '@/api/collector-client';

const MAX_QUERY_RETRIES = 3;

export const { TRPCProvider, useTRPC, useTRPCClient } = createTRPCContext<AppRouter>();

focusManager.setEventListener((handleFocus) => {
  const subscription = AppState.addEventListener('change', (state) => handleFocus(state === 'active'));
  return () => subscription.remove();
});

onlineManager.setEventListener((setOnline) => {
  const subscription = Network.addNetworkStateListener((state) => setOnline(state.isConnected !== false));
  return () => subscription.remove();
});

function isUnauthorized(error: unknown): boolean {
  return error instanceof TRPCClientError && error.data?.code === 'UNAUTHORIZED';
}

function isClientError(error: unknown): boolean {
  return error instanceof TRPCClientError && (error.data?.httpStatus ?? 500) < 500;
}

function createSessionQueryClient(onUnauthorized: () => void): QueryClient {
  const signOutWhenUnauthorized = (error: unknown) => {
    if (isUnauthorized(error)) onUnauthorized();
  };

  return new QueryClient({
    queryCache: new QueryCache({ onError: signOutWhenUnauthorized }),
    mutationCache: new MutationCache({ onError: signOutWhenUnauthorized }),
    defaultOptions: {
      queries: {
        retry: (failureCount, error) => !isClientError(error) && failureCount < MAX_QUERY_RETRIES,
      },
    },
  });
}

interface CollectorQueryProviderProps {
  server: ServerAddress;
  token: string;
  onUnauthorized: () => void;
  children: ReactNode;
}

export function CollectorQueryProvider({ server, token, onUnauthorized, children }: CollectorQueryProviderProps) {
  const [queryClient] = useState(() => createSessionQueryClient(onUnauthorized));
  const [trpcClient] = useState(() => createCollectorClient(server, token));

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider queryClient={queryClient} trpcClient={trpcClient}>
        {children}
      </TRPCProvider>
    </QueryClientProvider>
  );
}

export function useKstToday(): string {
  const [today, setToday] = useState(kstToday);

  useFocusEffect(
    useCallback(() => {
      setToday(kstToday());
      return focusManager.subscribe((isAppFocused) => {
        if (isAppFocused) setToday(kstToday());
      });
    }, [])
  );

  return today;
}
