import { toMaintenanceAlerts } from '@car-can-collector/domain/maintenance';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { Button, Card, Skeleton } from 'heroui-native';
import { Text, View } from 'react-native';

import { useTRPC } from '@/api/collector-query';
import { DataLoadError } from '@/components/DataLoadError';
import { PageHeader } from '@/components/PageHeader';
import { TabScreen } from '@/components/TabScreen';
import { MaintenanceAlertCards } from '@/screens/maintenance/MaintenanceAlertList';
import { MaintenanceRecordList } from '@/screens/maintenance/MaintenanceRecordList';
import { MaintenanceRecordModal } from '@/screens/maintenance/MaintenanceRecordModal';

const SKELETON_ALERT_CARDS = 3;
const SKELETON_RECORD_ROWS = 4;

export function MaintenanceScreen() {
  return (
    <TabScreen>
      <View className="flex-col gap-3">
        <MaintenanceSections />
      </View>
    </TabScreen>
  );
}

function MaintenanceSections() {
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

function MaintenanceSkeleton() {
  return (
    <>
      <View className="px-1">
        <Skeleton className="h-12 w-full rounded-3xl" />
      </View>
      <View className="flex-col gap-2.5">
        {Array.from({ length: SKELETON_ALERT_CARDS }, (_, card) => (
          <Card className="gap-2 rounded-2xl p-4" key={card}>
            <Skeleton className="h-5 w-28 rounded-md" />
            <Skeleton className="h-8 w-40 rounded-md" />
            <Skeleton className="h-1.5 w-full rounded-full" />
            <Skeleton className="h-4 w-52 rounded-md" />
          </Card>
        ))}
      </View>
      <Card
        accessibilityLabel="정비 이력 불러오는 중"
        accessibilityState={{ busy: true }}
        className="gap-0 rounded-2xl px-0 py-1"
      >
        <View className="px-4 pt-3 pb-1">
          <Text accessibilityRole="header" className="text-[15px] leading-normal font-semibold text-foreground">
            정비 이력
          </Text>
        </View>
        {Array.from({ length: SKELETON_RECORD_ROWS }, (_, row) => (
          <View className="min-h-[60px] flex-row items-center gap-3 border-t border-[var(--separator)] px-4" key={row}>
            <Skeleton className="h-4 w-14 rounded-md" />
            <Skeleton className="h-4 flex-1 rounded-md" />
          </View>
        ))}
      </Card>
    </>
  );
}
