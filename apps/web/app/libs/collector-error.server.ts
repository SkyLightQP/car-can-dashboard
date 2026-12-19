import { TRPCClientError } from '@trpc/client';

import { collectorErrorMessage } from '@car-can-collector/domain/collector-error';
import type { AppRouter } from '@car-can-collector/trpc';

export function toCollectorErrorMessage(error: unknown): string {
  if (!(error instanceof TRPCClientError)) throw error;
  return collectorErrorMessage((error as TRPCClientError<AppRouter>).data?.code);
}
