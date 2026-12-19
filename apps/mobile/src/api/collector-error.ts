import { collectorErrorMessage } from '@car-can-collector/domain/collector-error';
import type { AppRouter } from '@car-can-collector/trpc';
import { TRPCClientError } from '@trpc/client';

export function toCollectorErrorMessage(error: unknown): string {
  const code = error instanceof TRPCClientError ? (error as TRPCClientError<AppRouter>).data?.code : undefined;
  return collectorErrorMessage(code);
}
