import { Button } from '@heroui/react';
import { useRef, useState } from 'react';

import { ChartCard } from '@/components/ChartCard';
import { WeeklyTrendChart } from '@/components/charts/WeeklyTrendChart';
import { DailyTripTable } from '@/components/DailyTripTable';
import { DataLoadError } from '@/components/DataLoadError';
import { DriveReplay } from '@/components/DriveReplay';
import { CalendarIcon } from '@/components/Icons';
import { HeaderPill } from '@/components/HeaderPill';
import { PageHeader } from '@/components/PageHeader';
import { Section } from '@/components/Section';
import { StatCard } from '@/components/StatCard';
import { collectorContext } from '@/libs/collector-client.server';
import { ISO_DATE_PATTERN, kstDateRangeEndingToday } from '@/libs/datetime';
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

export default function Trips({ loaderData }: Route.ComponentProps) {
  const { today, initialReplayDate, recentTrips, dailyTrips, weeklySummary, weeklyTrend } = loaderData;
  const [replayDate, setReplayDate] = useState(initialReplayDate);
  const replaySectionRef = useRef<HTMLDivElement>(null);
  const totalDistanceKm = recentTrips.reduce((sum, trip) => sum + trip.distanceKm, 0);
  const drivenDays = recentTrips.filter((trip) => trip.distanceKm > 0).length;
  const peakSpeedKph = recentTrips.length ? Math.max(...recentTrips.map((trip) => trip.maxSpeedKph)) : 0;
  const weeklyTotalKm = weeklyTrend.reduce((sum, point) => sum + point.distanceKm, 0);
  const period = recentTrips.length ? `${recentTrips[0].label} – ${recentTrips[recentTrips.length - 1].label}` : '';
  const isReplayingToday = replayDate === today;

  const replayDay = (date: string) => {
    setReplayDate(date);
    replaySectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        actions={<HeaderPill icon={<CalendarIcon className="size-4" />}>{period}</HeaderPill>}
        eyebrow="주행 요약과 일별 기록"
        title="주행 기록"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard note="7일 합계" label="7일 주행거리" unit="km" value={totalDistanceKm.toFixed(1)} />
        <StatCard note="7일 중" label="주행한 날" unit="일" value={String(drivenDays)} />
        <StatCard note="7일 최고" label="최고 속도" unit="km/h" value={String(peakSpeedKph)} />
        <StatCard
          changePct={weeklySummary.distanceChangePct}
          note="직전 7일 대비"
          label="주간 평균 주행거리"
          unit="km"
          value={weeklySummary.avgDistanceKm.toFixed(1)}
        />
      </div>

      <ChartCard caption="최근 6주 합계" title="주간 추이" unit="km" value={weeklyTotalKm.toFixed(0)}>
        <WeeklyTrendChart data={weeklyTrend} />
      </ChartCard>

      <div className="scroll-mt-6" ref={replaySectionRef}>
        <DriveReplay
          action={
            isReplayingToday ? null : (
              <Button onPress={() => setReplayDate(today)} size="sm" variant="tertiary">
                오늘 주행
              </Button>
            )
          }
          date={replayDate}
          isToday={isReplayingToday}
          key={replayDate}
        />
      </div>

      <Section title="일별 기록">
        <DailyTripTable onReplay={replayDay} replayDate={replayDate} trips={dailyTrips} />
      </Section>
    </div>
  );
}
