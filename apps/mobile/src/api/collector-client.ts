import type { ServerAddress } from '@car-can-collector/domain/server-address';
import type { AppRouter } from '@car-can-collector/trpc';
import { createTRPCClient, httpBatchLink, httpLink, splitLink } from '@trpc/client';

export function createCollectorClient(server: ServerAddress, token: string) {
  const linkOptions = {
    url: `${server}/trpc`,
    headers: { authorization: `Bearer ${token}` },
    fetch: (url: RequestInfo | URL, init?: RequestInit) => fetch(url, { ...init, credentials: 'omit' }),
  };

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
