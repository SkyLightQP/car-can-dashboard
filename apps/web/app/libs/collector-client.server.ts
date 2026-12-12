import { createTRPCClient, httpBatchLink, httpLink, splitLink } from '@trpc/client';
import { createContext } from 'react-router';

import type { AppRouter } from '@car-can-collector/trpc';

const COLLECTOR_TRPC_URL = process.env.COLLECTOR_TRPC_URL ?? 'http://localhost:3000/trpc';

export function createCollectorClient(token: string) {
  const linkOptions = { url: COLLECTOR_TRPC_URL, headers: { authorization: `Bearer ${token}` } };

  return createTRPCClient<AppRouter>({
    links: [
      splitLink({
        condition: (operation) => operation.context.skipBatch === true,
        true: httpLink(linkOptions),
        false: httpBatchLink(linkOptions),
      }),
    ],
  });
}

export type CollectorClient = ReturnType<typeof createCollectorClient>;

export const collectorContext = createContext<CollectorClient>();
