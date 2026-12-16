import { toMaintenanceAlerts } from '@car-can-collector/domain/maintenance';
import { useQuery } from '@tanstack/react-query';
import { Button, Card, cn, Skeleton } from 'heroui-native';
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
const skeletonTone = 'bg-[rgba(234,234,235,0.7)] dark:bg-[rgba(38,39,40,0.7)]';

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
  const alertsQuery = useQuery(trpc.maintenance.alerts.queryOptions());
  const recordsQuery = useQuery(trpc.maintenance.records.list.queryOptions());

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
        <Skeleton className={cn('h-12 w-full rounded-3xl', skeletonTone)} />
      </View>
      <View className="flex-col gap-2.5">
        {Array.from({ length: SKELETON_ALERT_CARDS }, (_, card) => (
          <Card className="gap-2 rounded-2xl p-4" key={card}>
            <Skeleton className={cn('h-5 w-28 rounded-md', skeletonTone)} />
            <Skeleton className={cn('h-8 w-40 rounded-md', skeletonTone)} />
            <Skeleton className={cn('h-1.5 w-full rounded-full', skeletonTone)} />
            <Skeleton className={cn('h-4 w-52 rounded-md', skeletonTone)} />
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
            <Skeleton className={cn('h-4 w-14 rounded-md', skeletonTone)} />
            <Skeleton className={cn('h-4 flex-1 rounded-md', skeletonTone)} />
          </View>
        ))}
      </Card>
    </>
  );
}
