import { toMaintenanceAlerts } from '@car-can-collector/domain/maintenance';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { Button } from 'heroui-native';

import { useTRPC } from '@/api/collector-query';
import { DataLoadError } from '@/components/DataLoadError';
import { PageHeader } from '@/components/PageHeader';
import { MaintenanceAlertCards } from '@/screens/maintenance/MaintenanceAlertCards';
import { MaintenanceRecordList } from '@/screens/maintenance/MaintenanceRecordList';
import { MaintenanceRecordModal } from '@/screens/maintenance/MaintenanceRecordModal';
import { MaintenanceSkeleton } from '@/screens/maintenance/MaintenanceSkeleton';

export function MaintenanceSections() {
  const trpc = useTRPC();
  const isFocused = useIsFocused();
  const alertsQuery = useQuery(trpc.maintenance.alerts.queryOptions(undefined, { enabled: isFocused }));
  const recordsQuery = useQuery(trpc.maintenance.records.list.queryOptions(undefined, { enabled: isFocused }));

  if (!alertsQuery.data || !recordsQuery.data) {
    return alertsQuery.isError || recordsQuery.isError ? <DataLoadError /> : <MaintenanceSkeleton />;
  }

  const { currentOdometerKm } = alertsQuery.data;

  return (
    <>
      <PageHeader
        actions={
          <MaintenanceRecordModal
            defaultOdometerKm={currentOdometerKm}
            trigger={
              <Button className="h-12 w-full px-[18px]" variant="primary">
                정비 기록 추가
              </Button>
            }
          />
        }
      />
      <MaintenanceAlertCards alerts={toMaintenanceAlerts(alertsQuery.data)} />
      <MaintenanceRecordList defaultOdometerKm={currentOdometerKm} records={recordsQuery.data} />
    </>
  );
}
