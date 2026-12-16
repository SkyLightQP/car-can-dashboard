import type { AppRouter } from '@car-can-collector/trpc';
import { createTRPCClient, httpBatchLink, httpLink, splitLink } from '@trpc/client';

import { env } from '@/env';

export function createCollectorClient(token: string) {
  const linkOptions = { url: env.collectorTrpcUrl, headers: { authorization: `Bearer ${token}` } };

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
