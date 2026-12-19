import { dateRangeEndingOn, formatMonthDay, ISO_DATE_PATTERN } from '@car-can-collector/domain/datetime';
import {
  COMPARISON_DAYS,
  formatOneDecimal,
  RECENT_DAYS,
  RECENT_WEEKS,
  summarizeRecentDays,
  summarizeRecentWeek,
  toDailyTripPoints,
  toWeeklyPoints,
  weeklyTrendDistanceKm,
} from '@car-can-collector/domain/trip-stats';
import type { DailyTrip, WeeklyPoint } from '@car-can-collector/domain/types/dashboard';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { Card, cn, Skeleton } from 'heroui-native';
import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import { type ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKstToday, useTRPC } from '@/api/collector-query';
import { CardHeading } from '@/components/CardHeading';
import { ChartCard } from '@/components/ChartCard';
import { PeakBarChart } from '@/components/charts/PeakBarChart';
import { DataLoadError } from '@/components/DataLoadError';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { TabScreen } from '@/components/TabScreen';
import { DailyTripRecords, DailyTripRecordsSkeleton } from '@/screens/trips/DailyTripRecords';
import { DriveReplay } from '@/screens/trips/DriveReplay';

const STAT_LABELS = ['7일 주행거리', '주행한 날', '최고 속도', '주간 평균 주행거리'];
const STAT_GRID_CELL_CLASS = 'grow basis-[40%]';
const CHART_HEIGHT_CLASS = 'h-[150px]';
const REPLAY_SCROLL_MARGIN = 24;

function RecentWeekStats({ dailyTrips }: { dailyTrips: DailyTrip[] }) {
  const { distanceKm: totalDistanceKm, drivenDays, peakSpeedKph } = summarizeRecentDays(dailyTrips);
  const weeklySummary = summarizeRecentWeek(dailyTrips);

  return (
    <>
      <StatCard
        className={STAT_GRID_CELL_CLASS}
        label={STAT_LABELS[0]}
        unit="km"
        value={formatOneDecimal(totalDistanceKm)}
      />
      <StatCard
        className={STAT_GRID_CELL_CLASS}
        label={STAT_LABELS[1]}
        unit={`/ ${RECENT_DAYS}일`}
        value={String(drivenDays)}
      />
      <StatCard className={STAT_GRID_CELL_CLASS} label={STAT_LABELS[2]} unit="km/h" value={String(peakSpeedKph)} />
      <StatCard
        changePct={weeklySummary.distanceChangePct}
        className={STAT_GRID_CELL_CLASS}
        label={STAT_LABELS[3]}
        unit="km"
        value={formatOneDecimal(weeklySummary.avgDistanceKm)}
      />
    </>
  );
}

function RecentWeekStatsSkeleton() {
  return STAT_LABELS.map((label) => (
    <Card className={cn('gap-2 rounded-2xl p-4', STAT_GRID_CELL_CLASS)} key={label}>
      <Text className="text-xs font-normal text-[var(--muted)]">{label}</Text>
      <Skeleton className="h-7 w-24 rounded-md" />
    </Card>
  ));
}

function WeeklyTrendCard({ weeklyTrend }: { weeklyTrend: WeeklyPoint[] }) {
  const weeklyTotalKm = weeklyTrendDistanceKm(weeklyTrend);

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
    <Card className="gap-3 rounded-2xl p-4">
      <CardHeading
        aside={<Skeleton className="h-6 w-20 rounded-md" />}
        caption={`최근 ${RECENT_WEEKS}주 합계`}
        title="주간 추이"
      />
      <Skeleton className={cn('w-full rounded-xl', CHART_HEIGHT_CLASS)} />
    </Card>
  );
}

export function TripsScreen() {
  const trpc = useTRPC();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const replaySectionRef = useRef<ComponentRef<typeof View>>(null);
  const safeAreaInsets = useSafeAreaInsets();
  const { replay } = useLocalSearchParams<{ replay?: string }>();
  const isFocused = useIsFocused();
  const today = useKstToday();
  const comparisonRange = dateRangeEndingOn(today, COMPARISON_DAYS);
  const recentRange = dateRangeEndingOn(today, RECENT_DAYS);
  const replayParam = replay && ISO_DATE_PATTERN.test(replay) ? replay : null;
  const initialReplayDate = replayParam ?? today;
  const [replayDate, setReplayDate] = useState(initialReplayDate);
  const [syncedReplayDate, setSyncedReplayDate] = useState(initialReplayDate);
  const scrolledReplayParam = useRef(replayParam);
  const dailyTrips = useQuery(
    trpc.trips.daily.queryOptions(comparisonRange, { select: toDailyTripPoints, enabled: isFocused })
  );
  const weeklyTrend = useQuery(
    trpc.trips.weekly.queryOptions({ weeks: RECENT_WEEKS }, { select: toWeeklyPoints, enabled: isFocused })
  );

  if (syncedReplayDate !== initialReplayDate) {
    setSyncedReplayDate(initialReplayDate);
    setReplayDate(initialReplayDate);
  }

  const scrollToReplay = useCallback(() => {
    const scrollContent = scrollRef.current?.getInnerViewRef();
    if (!scrollContent) return;
    replaySectionRef.current?.measureLayout(scrollContent, (_x, y) => {
      scrollRef.current?.scrollTo({ y: y - REPLAY_SCROLL_MARGIN - safeAreaInsets.top, animated: true });
    });
  }, [safeAreaInsets.top]);

  useEffect(() => {
    if (scrolledReplayParam.current === replayParam) return;
    scrolledReplayParam.current = replayParam;
    if (replayParam) scrollToReplay();
  }, [replayParam, scrollToReplay]);

  if (dailyTrips.isError || weeklyTrend.isError) {
    return (
      <TabScreen scrollRef={scrollRef}>
        <DataLoadError />
      </TabScreen>
    );
  }

  const replayDay = (date: string) => {
    setReplayDate(date);
    scrollToReplay();
  };

  return (
    <TabScreen scrollRef={scrollRef}>
      <View className="flex flex-col gap-3">
        <PageHeader eyebrow={`${formatMonthDay(recentRange.from)} – ${formatMonthDay(recentRange.to)}`} />

        <View ref={replaySectionRef}>
          <DriveReplay
            date={replayDate}
            isToday={replayDate === today}
            key={replayDate}
            onShowToday={() => setReplayDate(today)}
          />
        </View>

        <View className="flex-row flex-wrap gap-2.5">
          {dailyTrips.data ? <RecentWeekStats dailyTrips={dailyTrips.data} /> : <RecentWeekStatsSkeleton />}
        </View>

        {weeklyTrend.data ? <WeeklyTrendCard weeklyTrend={weeklyTrend.data} /> : <WeeklyTrendCardSkeleton />}

        {dailyTrips.data ? (
          <DailyTripRecords onReplay={replayDay} replayDate={replayDate} trips={dailyTrips.data} />
        ) : (
          <DailyTripRecordsSkeleton />
        )}
      </View>
    </TabScreen>
  );
}
