import { collectorErrorMessage } from '@car-can-collector/domain/collector-error';
import type { MaintenanceIntent } from '@car-can-collector/domain/maintenance';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TRPCClientError } from '@trpc/client';

import type { createCollectorClient } from '@/api/collector-client';
import { useTRPC, useTRPCClient } from '@/api/collector-query';

type CollectorClient = ReturnType<typeof createCollectorClient>;

export async function sendMaintenanceIntent(collector: CollectorClient, payload: MaintenanceIntent): Promise<void> {
  switch (payload.intent) {
    case 'createRecord':
      await collector.maintenance.records.create.mutate(payload.record);
      return;
    case 'updateRecord':
      await collector.maintenance.records.update.mutate(payload.record);
      return;
    case 'deleteRecord':
      await collector.maintenance.records.delete.mutate({ id: payload.id });
      return;
    case 'updateSchedule':
      await collector.maintenance.schedules.update.mutate(payload.schedule);
      return;
  }
}

export function maintenanceErrorMessage(error: Error): string {
  return collectorErrorMessage(error instanceof TRPCClientError ? error.data?.code : undefined);
}

export type MaintenanceIntentMutation = ReturnType<typeof useMaintenanceIntent>;

export function useMaintenanceIntent() {
  const trpc = useTRPC();
  const collector = useTRPCClient();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: MaintenanceIntent) => sendMaintenanceIntent(collector, payload),
    onSuccess: () => queryClient.invalidateQueries(trpc.maintenance.pathFilter()),
  });
}
