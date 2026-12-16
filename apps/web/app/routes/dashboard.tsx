import { Card } from '@heroui/react';
import { Link } from 'react-router';

import { CardHeading } from '@/components/CardHeading';
import { ChartCard } from '@/components/ChartCard';
import { PeakBarChart } from '@/components/charts/PeakBarChart';
import { DataLoadError } from '@/components/DataLoadError';
import { MaintenanceAlertRows } from '@/components/MaintenanceAlertList';
import { StatCard } from '@/components/StatCard';
import { TodayDriveCard } from '@/components/TodayDriveCard';
import { VehicleSummaryCard } from '@/components/VehicleSummaryCard';
import { collectorContext } from '@/libs/collector-client.server';
import { formatKstShortDateTime, kstDateOf, kstDateRangeEndingToday } from '@car-can-collector/domain/datetime';
import { toMaintenanceAlerts } from '@car-can-collector/domain/maintenance';
import { compareByStatus } from '@car-can-collector/domain/status';
import { formatDrivingMinutes, summarizeRecentWeek, toDailyTripPoints } from '@car-can-collector/domain/trip-stats';
import { toBatteryReading, toTireReadings } from '@car-can-collector/domain/vehicle-readings';
import { readRecommendedTirePsi } from '@/libs/vehicle-profile.server';
import type { BatteryReading } from '@car-can-collector/domain/types/dashboard';

import type { Route } from './+types/dashboard';

const COMPARISON_DAYS = 14;
const RECENT_DAYS = 7;
const ALERT_PREVIEW_COUNT = 3;

export function meta(_: Route.MetaArgs) {
  return [{ title: '개요 | 차량 대시보드' }];
}

export async function loader({ context }: Route.LoaderArgs) {
  const collector = context.get(collectorContext);
  const [status, dailyTrips, lastDrive, maintenanceAlerts] = await Promise.all([
    collector.vehicle.status.query(),
    collector.trips.daily.query(kstDateRangeEndingToday(COMPARISON_DAYS)),
    collector.trips.last.query(),
    collector.maintenance.alerts.query(),
  ]);
  const dailyTripPoints = toDailyTripPoints(dailyTrips);
  const todayTrip = dailyTripPoints.at(-1);

  return {
    odometerKm: status?.odometerKm ?? null,
    engineOn: status?.engineOn ?? null,
    tireReadings: toTireReadings(status, readRecommendedTirePsi()),
    battery: toBatteryReading(status),
    dailyTrips: dailyTripPoints.slice(-RECENT_DAYS),
    weeklySummary: summarizeRecentWeek(dailyTripPoints),
    todayDrive: todayTrip && todayTrip.drivingMinutes > 0 ? todayTrip : null,
    lastDrive,
    maintenanceAlerts: toMaintenanceAlerts(maintenanceAlerts),
  };
}

export function ErrorBoundary() {
  return <DataLoadError title="개요" />;
}

function batteryNote(battery: BatteryReading | null): string {
  if (!battery) return '전압 미수신';
  return battery.engineOn ? '시동 중 충전 전압' : '12.2V 미만이면 점검 권장';
}

export default function Dashboard({ loaderData }: Route.ComponentProps) {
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
  } = loaderData;
  const recentDistanceKm = dailyTrips.reduce((sum, trip) => sum + trip.distanceKm, 0);
  const peakSpeedKph = Math.max(0, ...dailyTrips.map((trip) => trip.maxSpeedKph));
  const urgentAlert =
    [...maintenanceAlerts]
      .sort(compareByStatus)
      .find((alert) => alert.status === 'critical' || alert.status === 'warning') ?? null;

  return (
    <div className="flex flex-col gap-3 lg:gap-5">
      <h1 className="sr-only max-lg:hidden">개요</h1>

      <VehicleSummaryCard
        battery={battery}
        engineOn={engineOn}
        lastDriveDate={lastDrive ? kstDateOf(lastDrive.startedAt) : null}
        odometerKm={odometerKm}
        tireReadings={tireReadings}
        urgentAlert={urgentAlert}
      />

      <TodayDriveCard todayDrive={todayDrive} />

      <div className="grid grid-cols-2 gap-2.5 lg:gap-3 xl:grid-cols-4">
        <StatCard
          changePct={weeklySummary.distanceChangePct}
          label="주간 평균 주행거리"
          note="직전 7일 대비"
          unit="km"
          value={weeklySummary.avgDistanceKm.toFixed(1)}
        />
        <StatCard
          changePct={weeklySummary.speedChangePct}
          label="일일 평균 속도"
          note="직전 7일 대비"
          unit="km/h"
          value={weeklySummary.avgSpeedKph.toFixed(1)}
        />
        <StatCard
          label="배터리 전압"
          note={batteryNote(battery)}
          unit="V"
          value={battery ? battery.voltage.toFixed(1) : '-'}
        />
        <StatCard
          label="마지막 운전"
          note={
            lastDrive ? (
              <>
                {`${formatKstShortDateTime(lastDrive.startedAt)} · ${formatDrivingMinutes(lastDrive.durationMinutes)}`}
                <span className="max-sm:hidden">{` · 평균 ${lastDrive.avgSpeedKph} · 최고 ${lastDrive.maxSpeedKph} km/h`}</span>
              </>
            ) : (
              '기록 없음'
            )
          }
          unit={lastDrive ? 'km' : undefined}
          value={lastDrive ? lastDrive.distanceKm.toFixed(1) : '-'}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
        <ChartCard caption="최근 7일 합계" title="일일 주행거리" unit="km" value={recentDistanceKm.toFixed(1)}>
          <PeakBarChart
            className="h-[140px] sm:h-[180px]"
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
            className="h-[140px] sm:h-[180px]"
            label="최근 7일 일일 평균 속도 차트"
            rows={dailyTrips.map((trip) => ({
              label: trip.label,
              value: trip.avgSpeedKph,
              valueText: trip.avgSpeedKph > 0 ? String(trip.avgSpeedKph) : '',
              tooltipText: `평균 ${trip.avgSpeedKph} · 최고 ${trip.maxSpeedKph} km/h`,
            }))}
          />
        </ChartCard>
      </div>

      <Card className="gap-0 px-4 py-1 sm:px-5 sm:py-2">
        <CardHeading
          aside={
            <Link
              className="flex min-h-11 items-center text-[13px] font-semibold text-[var(--accent)] hover:text-[var(--accent-hover)]"
              to="/maintenance"
            >
              전체 보기
            </Link>
          }
          className="items-center"
          title="정비 알림"
        />
        <MaintenanceAlertRows alerts={maintenanceAlerts} limit={ALERT_PREVIEW_COUNT} />
      </Card>
    </div>
  );
}
