import { Suspense, useRef, useState } from 'react';
import { Await } from 'react-router';

import { DailyTripRecords } from '@/components/DailyTripRecords';
import { DailyTripRecordsSkeleton } from '@/components/DailyTripRecordsSkeleton';
import { DataLoadError } from '@/components/DataLoadError';
import { DriveReplay } from '@/components/DriveReplay';
import { PageHeader } from '@/components/PageHeader';
import { RecentWeekStats } from '@/components/RecentWeekStats';
import { RecentWeekStatsSkeleton } from '@/components/RecentWeekStatsSkeleton';
import { WeeklyTrendCard } from '@/components/WeeklyTrendCard';
import { WeeklyTrendCardSkeleton } from '@/components/WeeklyTrendCardSkeleton';
import { collectorContext } from '@/libs/collector-client.server';
import { formatMonthDay, ISO_DATE_PATTERN, kstDateRangeEndingToday } from '@car-can-collector/domain/datetime';
import {
  COMPARISON_DAYS,
  RECENT_DAYS,
  RECENT_WEEKS,
  toDailyTripPoints,
  toWeeklyPoints,
} from '@car-can-collector/domain/trip-stats';

import type { Route } from './+types/trips';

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
