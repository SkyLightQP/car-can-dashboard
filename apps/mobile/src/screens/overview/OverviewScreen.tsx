import { type DashboardOverview, toDashboardOverview } from '@car-can-collector/domain/dashboard-overview';
import { dateRangeEndingOn } from '@car-can-collector/domain/datetime';
import { COMPARISON_DAYS } from '@car-can-collector/domain/trip-stats';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import { useKstToday, useTRPC } from '@/api/collector-query';
import { DataLoadError } from '@/components/DataLoadError';
import { TabScreen } from '@/components/TabScreen';
import { OverviewCards } from '@/screens/overview/OverviewCards';
import { OverviewSkeleton } from '@/screens/overview/OverviewSkeleton';

function useDashboardOverview(): { overview: DashboardOverview | null; isError: boolean } {
  const trpc = useTRPC();
  const isFocused = useIsFocused();
  const today = useKstToday();
  const status = useQuery(trpc.vehicle.status.queryOptions(undefined, { enabled: isFocused }));
  const dailyTrips = useQuery(
    trpc.trips.daily.queryOptions(dateRangeEndingOn(today, COMPARISON_DAYS), { enabled: isFocused })
  );
  const lastDrive = useQuery(trpc.trips.last.queryOptions(undefined, { enabled: isFocused }));
  const maintenanceAlerts = useQuery(trpc.maintenance.alerts.queryOptions(undefined, { enabled: isFocused }));
  const vehicleSettings = useQuery(trpc.settings.vehicle.get.queryOptions(undefined, { enabled: isFocused }));
  const isError = [status, dailyTrips, lastDrive, maintenanceAlerts, vehicleSettings].some((query) => query.isError);

  if (
    status.data === undefined ||
    dailyTrips.data === undefined ||
    lastDrive.data === undefined ||
    maintenanceAlerts.data === undefined ||
    vehicleSettings.data === undefined
  ) {
    return { overview: null, isError };
  }

  const sources = {
    status: status.data,
    dailyTrips: dailyTrips.data,
    lastDrive: lastDrive.data,
    maintenanceAlerts: maintenanceAlerts.data,
  };
  return { overview: toDashboardOverview(sources, vehicleSettings.data.recommendedTirePsi), isError };
}

export function OverviewScreen() {
  const { overview, isError } = useDashboardOverview();

  if (!overview) {
    return <TabScreen>{isError ? <DataLoadError /> : <OverviewSkeleton />}</TabScreen>;
  }

  return (
    <TabScreen>
      <OverviewCards overview={overview} />
    </TabScreen>
  );
}
