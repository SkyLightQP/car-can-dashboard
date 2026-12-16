import { type DashboardOverview, toDashboardOverview } from '@car-can-collector/domain/dashboard-overview';
import { formatKstShortDateTime, kstDateOf, kstDateRangeEndingToday } from '@car-can-collector/domain/datetime';
import { ALERT_PREVIEW_COUNT, urgentAlertOf } from '@car-can-collector/domain/maintenance';
import { COMPARISON_DAYS, formatDrivingMinutes, summarizeRecentDays } from '@car-can-collector/domain/trip-stats';
import { batteryNote } from '@car-can-collector/domain/vehicle-readings';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Card } from 'heroui-native';
import { Pressable, Text, View } from 'react-native';

import { useTRPC } from '@/api/collector-query';
import { CardHeading } from '@/components/CardHeading';
import { ChartCard } from '@/components/ChartCard';
import { PeakBarChart } from '@/components/charts/PeakBarChart';
import { DataLoadError } from '@/components/DataLoadError';
import { StatCard } from '@/components/StatCard';
import { TabScreen } from '@/components/TabScreen';
import { env } from '@/env';
import { MaintenanceAlertRows } from '@/screens/maintenance/MaintenanceAlertList';
import { TodayDriveCard } from '@/screens/overview/TodayDriveCard';
import { VehicleSummaryCard } from '@/screens/overview/VehicleSummaryCard';

function useDashboardOverview(): { overview: DashboardOverview | null; isError: boolean } {
  const trpc = useTRPC();
  const status = useQuery(trpc.vehicle.status.queryOptions());
  const dailyTrips = useQuery(trpc.trips.daily.queryOptions(kstDateRangeEndingToday(COMPARISON_DAYS)));
  const lastDrive = useQuery(trpc.trips.last.queryOptions());
  const maintenanceAlerts = useQuery(trpc.maintenance.alerts.queryOptions());
  const isError = [status, dailyTrips, lastDrive, maintenanceAlerts].some((query) => query.isError);

  if (
    status.data === undefined ||
    dailyTrips.data === undefined ||
    lastDrive.data === undefined ||
    maintenanceAlerts.data === undefined
  ) {
    return { overview: null, isError };
  }

  const sources = {
    status: status.data,
    dailyTrips: dailyTrips.data,
    lastDrive: lastDrive.data,
    maintenanceAlerts: maintenanceAlerts.data,
  };
  return { overview: toDashboardOverview(sources, env.recommendedTirePsi), isError };
}

export function OverviewScreen() {
  const { overview, isError } = useDashboardOverview();

  if (!overview) {
    return <TabScreen>{isError ? <DataLoadError /> : null}</TabScreen>;
  }

  return (
    <TabScreen>
      <OverviewCards overview={overview} />
    </TabScreen>
  );
}

function OverviewCards({ overview }: { overview: DashboardOverview }) {
  const {
    odometerKm,
    engineOn,
    tireReadings,
    battery,
    dailyTrips,
    weeklySummary,
    todayDrive,
    lastDrive,
    maintenanceAlerts,
  } = overview;
  const { distanceKm: recentDistanceKm, peakSpeedKph } = summarizeRecentDays(dailyTrips);
  const urgentAlert = urgentAlertOf(maintenanceAlerts);

  return (
    <View className="flex-col gap-3">
      <VehicleSummaryCard
        battery={battery}
        engineOn={engineOn}
        lastDriveDate={lastDrive ? kstDateOf(lastDrive.startedAt) : null}
        odometerKm={odometerKm}
        tireReadings={tireReadings}
        urgentAlert={urgentAlert}
      />

      <TodayDriveCard todayDrive={todayDrive} />

      <View className="flex-row flex-wrap gap-2.5">
        <StatCard
          changePct={weeklySummary.distanceChangePct}
          className="grow basis-[40%]"
          label="주간 평균 주행거리"
          note="직전 7일 대비"
          unit="km"
          value={weeklySummary.avgDistanceKm.toFixed(1)}
        />
        <StatCard
          changePct={weeklySummary.speedChangePct}
          className="grow basis-[40%]"
          label="일일 평균 속도"
          note="직전 7일 대비"
          unit="km/h"
          value={weeklySummary.avgSpeedKph.toFixed(1)}
        />
        <StatCard
          className="grow basis-[40%]"
          label="배터리 전압"
          note={batteryNote(battery)}
          unit="V"
          value={battery ? battery.voltage.toFixed(1) : '-'}
        />
        <StatCard
          className="grow basis-[40%]"
          label="마지막 운전"
          note={
            lastDrive
              ? `${formatKstShortDateTime(lastDrive.startedAt)} · ${formatDrivingMinutes(lastDrive.durationMinutes)}`
              : '기록 없음'
          }
          unit={lastDrive ? 'km' : undefined}
          value={lastDrive ? lastDrive.distanceKm.toFixed(1) : '-'}
        />
      </View>

      <View className="flex-col gap-3">
        <ChartCard caption="최근 7일 합계" title="일일 주행거리" unit="km" value={recentDistanceKm.toFixed(1)}>
          <PeakBarChart
            className="h-[140px]"
            label="최근 7일 일일 주행거리 차트"
            rows={dailyTrips.map((trip) => ({
              label: trip.label,
              value: trip.distanceKm,
              valueText: trip.distanceKm > 0 ? trip.distanceKm.toFixed(1) : '',
              tooltipText: `${trip.distanceKm.toFixed(1)} km`,
            }))}
          />
        </ChartCard>
        <ChartCard
          caption={`최근 7일 최고 ${peakSpeedKph} km/h`}
          title="일일 평균 속도"
          unit="km/h"
          value={weeklySummary.avgSpeedKph.toFixed(1)}
        >
          <PeakBarChart
            className="h-[140px]"
            label="최근 7일 일일 평균 속도 차트"
            rows={dailyTrips.map((trip) => ({
              label: trip.label,
              value: trip.avgSpeedKph,
              valueText: trip.avgSpeedKph > 0 ? String(trip.avgSpeedKph) : '',
              tooltipText: `평균 ${trip.avgSpeedKph} · 최고 ${trip.maxSpeedKph} km/h`,
            }))}
          />
        </ChartCard>
      </View>

      <Card className="gap-0 rounded-2xl px-4 py-1">
        <CardHeading
          aside={
            <Link asChild href="/maintenance">
              <Pressable accessibilityRole="link" className="min-h-11 flex-row items-center">
                <Text className="text-[13px] leading-normal font-semibold text-[var(--accent)]">전체 보기</Text>
              </Pressable>
            </Link>
          }
          className="items-center"
          title="정비 알림"
        />
        <MaintenanceAlertRows alerts={maintenanceAlerts} limit={ALERT_PREVIEW_COUNT} />
      </Card>
    </View>
  );
}
