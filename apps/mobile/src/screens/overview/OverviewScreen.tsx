import { type DashboardOverview, toDashboardOverview } from '@car-can-collector/domain/dashboard-overview';
import { dateRangeEndingOn, formatKstShortDateTime, kstDateOf } from '@car-can-collector/domain/datetime';
import { ALERT_PREVIEW_COUNT, urgentAlertOf } from '@car-can-collector/domain/maintenance';
import { COMPARISON_DAYS, formatDrivingMinutes, summarizeRecentDays } from '@car-can-collector/domain/trip-stats';
import { batteryNote } from '@car-can-collector/domain/vehicle-readings';
import { useQuery } from '@tanstack/react-query';
import { Link, useIsFocused } from 'expo-router';
import { Card, Skeleton } from 'heroui-native';
import { Pressable, Text, View } from 'react-native';

import { useKstToday, useTRPC } from '@/api/collector-query';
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
  const isFocused = useIsFocused();
  const today = useKstToday();
  const status = useQuery(trpc.vehicle.status.queryOptions(undefined, { enabled: isFocused }));
  const dailyTrips = useQuery(
    trpc.trips.daily.queryOptions(dateRangeEndingOn(today, COMPARISON_DAYS), { enabled: isFocused })
  );
  const lastDrive = useQuery(trpc.trips.last.queryOptions(undefined, { enabled: isFocused }));
  const maintenanceAlerts = useQuery(trpc.maintenance.alerts.queryOptions(undefined, { enabled: isFocused }));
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
    return <TabScreen>{isError ? <DataLoadError /> : <OverviewSkeleton />}</TabScreen>;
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

const SKELETON_STATUS_TERMS = ['시동', '배터리', '정비'];
const SKELETON_TODAY_TERMS = ['주행거리', '주행시간', '최고 속도', '평균 속도', '연비'];
const SKELETON_STAT_LABELS = ['주간 평균 주행거리', '일일 평균 속도', '배터리 전압', '마지막 운전'];
const SKELETON_CHART_TITLES = ['일일 주행거리', '일일 평균 속도'];

function OverviewSkeleton() {
  return (
    <View accessibilityLabel="개요 불러오는 중" accessibilityState={{ busy: true }} className="flex-col gap-3">
      <Card className="gap-[18px] rounded-2xl p-5">
        <View className="flex-col gap-0.5">
          <Text className="text-xs font-normal tracking-[0.96px] text-[var(--muted)]">총 주행거리</Text>
          <Skeleton className="h-[46px] w-44 rounded-md" />
        </View>
        <Skeleton className="h-[173px] w-full rounded-xl" />
        <View className="flex-col">
          {SKELETON_STATUS_TERMS.map((term) => (
            <View
              className="flex-row items-center justify-between gap-3 border-t border-[var(--separator)] py-2.5"
              key={term}
            >
              <Text className="text-sm leading-normal font-normal text-[var(--muted)]">{term}</Text>
              <Skeleton className="h-4 w-20 rounded-md" />
            </View>
          ))}
        </View>
        <View className="flex-row gap-2">
          <Skeleton className="h-12 flex-1 rounded-3xl" />
          <Skeleton className="h-12 flex-1 rounded-3xl" />
        </View>
      </Card>

      <Card className="gap-3 rounded-2xl p-4">
        <CardHeading title="오늘 주행" />
        <View className="flex-row flex-wrap gap-x-4 gap-y-3">
          {SKELETON_TODAY_TERMS.map((term) => (
            <View className="grow basis-[40%] flex-col gap-0.5" key={term}>
              <Text className="text-xs font-normal text-[var(--muted)]">{term}</Text>
              <Skeleton className="h-8 w-20 rounded-md" />
            </View>
          ))}
        </View>
      </Card>

      <View className="flex-row flex-wrap gap-2.5">
        {SKELETON_STAT_LABELS.map((label) => (
          <Card className="grow basis-[40%] gap-0.5 rounded-2xl p-4" key={label}>
            <Text className="text-xs font-normal text-[var(--muted)]">{label}</Text>
            <Skeleton className="h-8 w-20 rounded-md" />
            <Skeleton className="mt-1 h-3.5 w-24 rounded-md" />
          </Card>
        ))}
      </View>

      {SKELETON_CHART_TITLES.map((title) => (
        <Card className="gap-3 rounded-2xl p-4" key={title}>
          <CardHeading aside={<Skeleton className="h-6 w-20 rounded-md" />} title={title} />
          <Skeleton className="h-[140px] w-full rounded-xl" />
        </Card>
      ))}

      <Card className="gap-0 rounded-2xl px-4 py-1">
        <CardHeading className="min-h-11 items-center" title="정비 알림" />
        {Array.from({ length: ALERT_PREVIEW_COUNT }, (_, row) => (
          <View className="gap-y-1.5 border-t border-[var(--separator)] py-3" key={row}>
            <Skeleton className="h-5 w-32 rounded-md" />
            <Skeleton className="h-1.5 w-full rounded-full" />
          </View>
        ))}
      </Card>
    </View>
  );
}
