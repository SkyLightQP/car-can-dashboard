import { dateRangeEndingOn, formatMonthDay, ISO_DATE_PATTERN } from '@car-can-collector/domain/datetime';
import {
  COMPARISON_DAYS,
  RECENT_DAYS,
  RECENT_WEEKS,
  toDailyTripPoints,
  toWeeklyPoints,
} from '@car-can-collector/domain/trip-stats';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useCallback, useEffect, useRef, useState } from 'react';
import { type ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKstToday, useTRPC } from '@/api/collector-query';
import { DataLoadError } from '@/components/DataLoadError';
import { PageHeader } from '@/components/PageHeader';
import { TabScreen } from '@/components/TabScreen';
import { DailyTripRecords } from '@/screens/trips/DailyTripRecords';
import { DailyTripRecordsSkeleton } from '@/screens/trips/DailyTripRecordsSkeleton';
import { DriveReplay } from '@/screens/trips/DriveReplay';
import { RecentWeekStats } from '@/screens/trips/RecentWeekStats';
import { RecentWeekStatsSkeleton } from '@/screens/trips/RecentWeekStatsSkeleton';
import { WeeklyTrendCard } from '@/screens/trips/WeeklyTrendCard';
import { WeeklyTrendCardSkeleton } from '@/screens/trips/WeeklyTrendCardSkeleton';

const REPLAY_SCROLL_MARGIN = 24;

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
