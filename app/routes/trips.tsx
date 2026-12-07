import { useRef, useState } from 'react';

import { ChartCard } from '@/components/ChartCard';
import { PeakBarChart } from '@/components/charts/PeakBarChart';
import { DailyTripRecords } from '@/components/DailyTripRecords';
import { DataLoadError } from '@/components/DataLoadError';
import { DriveReplay } from '@/components/DriveReplay';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { collectorContext } from '@/libs/collector-client.server';
import { formatMonthDay, ISO_DATE_PATTERN, kstDateRangeEndingToday } from '@/libs/datetime';
import { summarizeRecentWeek, toDailyTripPoints, toWeeklyPoints } from '@/libs/trip-stats';

import type { Route } from './+types/trips';

const COMPARISON_DAYS = 14;
const RECENT_DAYS = 7;
const RECENT_WEEKS = 6;

export function meta(_: Route.MetaArgs) {
  return [{ title: '주행 기록 | 차량 대시보드' }];
}

export async function loader({ request, context }: Route.LoaderArgs) {
  const collector = context.get(collectorContext);
  const comparisonRange = kstDateRangeEndingToday(COMPARISON_DAYS);
  const requestedReplayDate = new URL(request.url).searchParams.get('replay');
  const [dailyTrips, weeklyTrips] = await Promise.all([
    collector.trips.daily.query(comparisonRange),
    collector.trips.weekly.query({ weeks: RECENT_WEEKS }),
  ]);
  const dailyTripPoints = toDailyTripPoints(dailyTrips);

  return {
    today: comparisonRange.to,
    initialReplayDate:
      requestedReplayDate && ISO_DATE_PATTERN.test(requestedReplayDate) ? requestedReplayDate : comparisonRange.to,
    recentTrips: dailyTripPoints.slice(-RECENT_DAYS),
    dailyTrips: dailyTripPoints,
    weeklySummary: summarizeRecentWeek(dailyTripPoints),
    weeklyTrend: toWeeklyPoints(weeklyTrips),
  };
}

export function ErrorBoundary() {
  return <DataLoadError title="주행 기록" />;
}

function formatOneDecimal(value: number): string {
  return value.toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export default function Trips({ loaderData }: Route.ComponentProps) {
  const { today, initialReplayDate, recentTrips, dailyTrips, weeklySummary, weeklyTrend } = loaderData;
  const [replayDate, setReplayDate] = useState(initialReplayDate);
  const replaySectionRef = useRef<HTMLDivElement>(null);
  const totalDistanceKm = recentTrips.reduce((sum, trip) => sum + trip.distanceKm, 0);
  const drivenDays = recentTrips.filter((trip) => trip.distanceKm > 0).length;
  const peakSpeedKph = Math.max(0, ...recentTrips.map((trip) => trip.maxSpeedKph));
  const weeklyTotalKm = weeklyTrend.reduce((sum, point) => sum + point.distanceKm, 0);
  const firstDay = recentTrips.at(0);
  const lastDay = recentTrips.at(-1);
  const period = firstDay && lastDay ? `${formatMonthDay(firstDay.date)} – ${formatMonthDay(lastDay.date)}` : undefined;

  const replayDay = (date: string) => {
    setReplayDate(date);
    replaySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex flex-col gap-3 lg:gap-5">
      <PageHeader eyebrow={period} title="주행 기록" />

      <div className="scroll-mt-6" ref={replaySectionRef}>
        <DriveReplay
          date={replayDate}
          isToday={replayDate === today}
          key={replayDate}
          onShowToday={() => setReplayDate(today)}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:gap-3 xl:grid-cols-4">
        <StatCard label="7일 주행거리" unit="km" value={formatOneDecimal(totalDistanceKm)} />
        <StatCard label="주행한 날" unit={`/ ${RECENT_DAYS}일`} value={String(drivenDays)} />
        <StatCard label="최고 속도" unit="km/h" value={String(peakSpeedKph)} />
        <StatCard
          changePct={weeklySummary.distanceChangePct}
          label="주간 평균 주행거리"
          unit="km"
          value={formatOneDecimal(weeklySummary.avgDistanceKm)}
        />
      </div>

      <ChartCard
        caption={`최근 ${RECENT_WEEKS}주 합계`}
        title="주간 추이"
        unit="km"
        value={Math.round(weeklyTotalKm).toLocaleString('ko-KR')}
      >
        <PeakBarChart
          className="h-[150px] sm:h-[180px]"
          label={`최근 ${RECENT_WEEKS}주 주간 주행거리 차트`}
          maxBarSize={56}
          rows={weeklyTrend.map((week) => ({
            label: week.weekLabel,
            value: week.distanceKm,
            valueText: week.distanceKm > 0 ? Math.round(week.distanceKm).toLocaleString('ko-KR') : '',
            tooltipText: `${formatOneDecimal(week.distanceKm)} km · 평균 ${week.avgSpeedKph} km/h`,
          }))}
        />
      </ChartCard>

      <DailyTripRecords onReplay={replayDay} replayDate={replayDate} trips={dailyTrips} />
    </div>
  );
}
