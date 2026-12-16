import { Card, Skeleton } from '@heroui/react';
import { Suspense, useRef, useState } from 'react';
import { Await } from 'react-router';

import { CardHeading } from '@/components/CardHeading';
import { ChartCard } from '@/components/ChartCard';
import { PeakBarChart } from '@/components/charts/PeakBarChart';
import { DailyTripRecords, DailyTripRecordsSkeleton } from '@/components/DailyTripRecords';
import { DataLoadError } from '@/components/DataLoadError';
import { DriveReplay } from '@/components/DriveReplay';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { collectorContext } from '@/libs/collector-client.server';
import { formatMonthDay, ISO_DATE_PATTERN, kstDateRangeEndingToday } from '@car-can-collector/domain/datetime';
import { summarizeRecentWeek, toDailyTripPoints, toWeeklyPoints } from '@car-can-collector/domain/trip-stats';
import type { DailyTrip, WeeklyPoint } from '@car-can-collector/domain/types/dashboard';

import type { Route } from './+types/trips';

const COMPARISON_DAYS = 14;
const RECENT_DAYS = 7;
const RECENT_WEEKS = 6;
const STAT_LABELS = ['7일 주행거리', '주행한 날', '최고 속도', '주간 평균 주행거리'];
const CHART_HEIGHT_CLASS = 'h-[150px] sm:h-[180px]';

export function meta(_: Route.MetaArgs) {
  return [{ title: '주행 기록 | 차량 대시보드' }];
}

export function loader({ request, context }: Route.LoaderArgs) {
  const collector = context.get(collectorContext);
  const comparisonRange = kstDateRangeEndingToday(COMPARISON_DAYS);
  const recentRange = kstDateRangeEndingToday(RECENT_DAYS);
  const requestedReplayDate = new URL(request.url).searchParams.get('replay');

  return {
    today: comparisonRange.to,
    initialReplayDate:
      requestedReplayDate && ISO_DATE_PATTERN.test(requestedReplayDate) ? requestedReplayDate : comparisonRange.to,
    period: `${formatMonthDay(recentRange.from)} – ${formatMonthDay(recentRange.to)}`,
    dailyTrips: collector.trips.daily.query(comparisonRange).then(toDailyTripPoints),
    weeklyTrend: collector.trips.weekly.query({ weeks: RECENT_WEEKS }).then(toWeeklyPoints),
  };
}

export function ErrorBoundary() {
  return <DataLoadError title="주행 기록" />;
}

function formatOneDecimal(value: number): string {
  return value.toLocaleString('ko-KR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function RecentWeekStats({ dailyTrips }: { dailyTrips: DailyTrip[] }) {
  const recentTrips = dailyTrips.slice(-RECENT_DAYS);
  const totalDistanceKm = recentTrips.reduce((sum, trip) => sum + trip.distanceKm, 0);
  const drivenDays = recentTrips.filter((trip) => trip.distanceKm > 0).length;
  const peakSpeedKph = Math.max(0, ...recentTrips.map((trip) => trip.maxSpeedKph));
  const weeklySummary = summarizeRecentWeek(dailyTrips);

  return (
    <>
      <StatCard label={STAT_LABELS[0]} unit="km" value={formatOneDecimal(totalDistanceKm)} />
      <StatCard label={STAT_LABELS[1]} unit={`/ ${RECENT_DAYS}일`} value={String(drivenDays)} />
      <StatCard label={STAT_LABELS[2]} unit="km/h" value={String(peakSpeedKph)} />
      <StatCard
        changePct={weeklySummary.distanceChangePct}
        label={STAT_LABELS[3]}
        unit="km"
        value={formatOneDecimal(weeklySummary.avgDistanceKm)}
      />
    </>
  );
}

function RecentWeekStatsSkeleton() {
  return STAT_LABELS.map((label) => (
    <Card className="gap-2 p-4 sm:p-5" key={label}>
      <span className="text-xs text-[var(--muted)] sm:text-[13px]">{label}</span>
      <Skeleton className="h-7 w-24 rounded-md sm:h-8" />
    </Card>
  ));
}

function WeeklyTrendCard({ weeklyTrend }: { weeklyTrend: WeeklyPoint[] }) {
  const weeklyTotalKm = weeklyTrend.reduce((sum, point) => sum + point.distanceKm, 0);

  return (
    <ChartCard
      caption={`최근 ${RECENT_WEEKS}주 합계`}
      title="주간 추이"
      unit="km"
      value={Math.round(weeklyTotalKm).toLocaleString('ko-KR')}
    >
      <PeakBarChart
        className={CHART_HEIGHT_CLASS}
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
  );
}

function WeeklyTrendCardSkeleton() {
  return (
    <Card className="gap-3 p-4 sm:gap-4 sm:p-5">
      <CardHeading
        aside={<Skeleton className="h-6 w-20 rounded-md" />}
        caption={`최근 ${RECENT_WEEKS}주 합계`}
        title="주간 추이"
      />
      <Skeleton className={`w-full rounded-xl ${CHART_HEIGHT_CLASS}`} />
    </Card>
  );
}

export default function Trips({ loaderData }: Route.ComponentProps) {
  const { today, initialReplayDate, period, dailyTrips, weeklyTrend } = loaderData;
  const [replayDate, setReplayDate] = useState(initialReplayDate);
  const [syncedReplayDate, setSyncedReplayDate] = useState(initialReplayDate);
  if (syncedReplayDate !== initialReplayDate) {
    setSyncedReplayDate(initialReplayDate);
    setReplayDate(initialReplayDate);
  }
  const replaySectionRef = useRef<HTMLDivElement>(null);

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
        <Suspense fallback={<RecentWeekStatsSkeleton />}>
          <Await resolve={dailyTrips}>{(trips) => <RecentWeekStats dailyTrips={trips} />}</Await>
        </Suspense>
      </div>

      <Suspense fallback={<WeeklyTrendCardSkeleton />}>
        <Await resolve={weeklyTrend}>{(weeks) => <WeeklyTrendCard weeklyTrend={weeks} />}</Await>
      </Suspense>

      <Suspense fallback={<DailyTripRecordsSkeleton />}>
        <Await resolve={dailyTrips}>
          {(trips) => <DailyTripRecords onReplay={replayDay} replayDate={replayDate} trips={trips} />}
        </Await>
      </Suspense>
    </div>
  );
}
