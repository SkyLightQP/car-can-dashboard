import type { AppRouter } from '@car-can-collector/trpc';
import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { TRPCClientError } from '@trpc/client';
import { createTRPCContext } from '@trpc/tanstack-react-query';
import { type ReactNode, useState } from 'react';

import { createCollectorClient } from '@/api/collector-client';

const MAX_QUERY_RETRIES = 3;

export const { TRPCProvider, useTRPC, useTRPCClient } = createTRPCContext<AppRouter>();

function isUnauthorized(error: unknown): boolean {
  return error instanceof TRPCClientError && error.data?.code === 'UNAUTHORIZED';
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
        retry: (failureCount, error) => !isUnauthorized(error) && failureCount < MAX_QUERY_RETRIES,
      },
    },
  });
}

interface CollectorQueryProviderProps {
  token: string;
  onUnauthorized: () => void;
  children: ReactNode;
}

export function CollectorQueryProvider({ token, onUnauthorized, children }: CollectorQueryProviderProps) {
  const [queryClient] = useState(() => createSessionQueryClient(onUnauthorized));
  const [trpcClient] = useState(() => createCollectorClient(token));

  return (
    <QueryClientProvider client={queryClient}>
      <TRPCProvider queryClient={queryClient} trpcClient={trpcClient}>
        {children}
      </TRPCProvider>
    </QueryClientProvider>
  );
}
