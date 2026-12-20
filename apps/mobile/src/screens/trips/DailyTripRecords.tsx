import { uniqueNewestFirst } from '@car-can-collector/domain/trip-stats';
import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';
import { useMutation } from '@tanstack/react-query';
import { Button, Card, Spinner } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { useTRPCClient } from '@/api/collector-query';
import { ChevronDownIcon } from '@/components/icons/ChevronDownIcon';
import { headingClass } from '@/screens/trips/daily-trip-heading';
import { DailyTripRow } from '@/screens/trips/DailyTripRow';
import { type DailyTripPage, fetchOlderDailyTrips } from '@/screens/trips/older-daily-trips';

interface DailyTripRecordsProps {
  trips: DailyTrip[];
  replayDate: string;
  onReplay: (date: string) => void;
}

export function DailyTripRecords({ trips, replayDate, onReplay }: DailyTripRecordsProps) {
  const collector = useTRPCClient();
  const muted = String(useCSSVariable('--muted'));
  const [olderPages, setOlderPages] = useState<DailyTripPage[]>([]);
  const olderTripsLoad = useMutation({
    mutationFn: (before: string) => fetchOlderDailyTrips(collector, before),
    onSuccess: (page) => setOlderPages((pages) => [...pages, page]),
  });

  const newestFirstTrips = uniqueNewestFirst([...trips, ...olderPages.flatMap((page) => page.trips)]);
  const oldestShownDate = newestFirstTrips.at(-1)?.date;
  const hasMore = olderPages.at(-1)?.hasMore ?? true;
  const isLoadingMore = olderTripsLoad.isPending;

  return (
    <Card className="gap-0 rounded-2xl p-0">
      <Text accessibilityRole="header" className={headingClass}>
        일별 기록
      </Text>

      <View accessibilityLabel="일별 주행 기록" accessibilityRole="list">
        {newestFirstTrips.map((trip) => (
          <DailyTripRow isSelected={trip.date === replayDate} key={trip.date} onReplay={onReplay} trip={trip} />
        ))}
      </View>

      {hasMore && oldestShownDate ? (
        <View className="flex-col border-t border-[var(--separator)]">
          {olderTripsLoad.isError ? (
            <Text className="px-4 pt-3 text-center text-xs font-normal text-[var(--danger)]">
              기록을 불러오지 못했습니다. 다시 시도해 주세요.
            </Text>
          ) : null}
          <Button
            accessibilityState={{ busy: isLoadingMore, disabled: isLoadingMore }}
            className="h-12 w-full gap-1.5 rounded-none rounded-b-2xl"
            isDisabled={isLoadingMore}
            onPress={() => olderTripsLoad.mutate(oldestShownDate)}
            variant="ghost"
          >
            {isLoadingMore ? (
              <Spinner color={muted} size="sm" />
            ) : (
              <ChevronDownIcon className="size-4" colorClassName="accent-[var(--muted)]" />
            )}
            <Button.Label className="text-[13px] font-medium text-[var(--muted)]">더보기</Button.Label>
          </Button>
        </View>
      ) : null}
      {!hasMore ? (
        <Text className="border-t border-[var(--separator)] py-3 text-center text-xs font-normal text-[var(--muted)]">
          최근 1년 기록을 모두 불러왔습니다
        </Text>
      ) : null}
    </Card>
  );
}
