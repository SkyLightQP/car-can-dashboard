import { formatDrivingMinutes, hasDrivingTime, uniqueNewestFirst } from '@car-can-collector/domain/trip-stats';
import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';
import { useMutation } from '@tanstack/react-query';
import { Button, Card, cn, Skeleton, Spinner } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useCSSVariable } from 'uniwind';

import { useTRPCClient } from '@/api/collector-query';
import { ChevronDownIcon, PlayIcon } from '@/components/Icons';
import { type DailyTripPage, fetchOlderDailyTrips } from '@/screens/trips/older-daily-trips';

interface DailyTripRecordsProps {
  trips: DailyTrip[];
  replayDate: string;
  onReplay: (date: string) => void;
}

interface DailyTripRowProps {
  trip: DailyTrip;
  isSelected: boolean;
  onReplay: (date: string) => void;
}

const headingClass = 'px-4 pt-4 pb-1 text-[15px] leading-normal font-semibold text-foreground';
const SKELETON_ROWS = 7;

function ReplayButton({ trip, isSelected, onReplay }: DailyTripRowProps) {
  return (
    <Button
      accessibilityLabel={`${trip.date} 주행 재생`}
      accessibilityState={{ selected: isSelected }}
      className="size-11 shrink-0 rounded-full"
      isIconOnly
      onPress={() => onReplay(trip.date)}
      variant={isSelected ? 'primary' : 'tertiary'}
    >
      <PlayIcon
        className="size-3.5"
        colorClassName={isSelected ? 'accent-[var(--accent-foreground)]' : 'accent-[var(--foreground)]'}
        fill="currentColor"
      />
    </Button>
  );
}

function DailyTripRow({ trip, isSelected, onReplay }: DailyTripRowProps) {
  const hasDrive = hasDrivingTime(trip);

  return (
    <View className="min-h-[60px] flex-row items-center gap-3 border-t border-[var(--separator)] py-2 pr-3 pl-4">
      <View className="min-w-0 flex-1 flex-col">
        <Text
          className={cn('text-sm leading-normal font-semibold', hasDrive ? 'text-foreground' : 'text-[var(--muted)]')}
        >
          {trip.label}
        </Text>
        <Text className="text-xs font-normal text-[var(--muted)] tabular-nums" numberOfLines={1}>
          {hasDrive
            ? `${formatDrivingMinutes(trip.drivingMinutes)} · 평균 ${trip.avgSpeedKph} · 최고 ${trip.maxSpeedKph} km/h`
            : '주행 없음'}
        </Text>
      </View>
      {hasDrive ? (
        <>
          <View className="shrink-0 flex-col items-end">
            <Text className="text-[15px] leading-normal font-semibold text-foreground tabular-nums">
              {`${trip.distanceKm.toFixed(1)} km`}
            </Text>
            {trip.fuelEconomyKmPerL === undefined ? null : (
              <Text className="text-xs font-normal text-[var(--muted)] tabular-nums">
                {`${trip.fuelEconomyKmPerL.toFixed(1)} km/L`}
              </Text>
            )}
          </View>
          <ReplayButton isSelected={isSelected} onReplay={onReplay} trip={trip} />
        </>
      ) : null}
    </View>
  );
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
            accessibilityState={{ busy: isLoadingMore }}
            className={cn('h-12 w-full gap-1.5 rounded-none rounded-b-2xl', isLoadingMore && 'pointer-events-none')}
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

export function DailyTripRecordsSkeleton() {
  return (
    <Card className="gap-0 rounded-2xl p-0">
      <Text accessibilityRole="header" className={headingClass}>
        일별 기록
      </Text>
      <View accessibilityLabel="일별 주행 기록 불러오는 중" accessibilityState={{ busy: true }}>
        {Array.from({ length: SKELETON_ROWS }, (_, row) => (
          <View className="min-h-[52px] flex-row items-center gap-4 border-t border-[var(--separator)] px-4" key={row}>
            <Skeleton className="h-4 w-20 rounded-md bg-surface-tertiary opacity-70" />
            <Skeleton className="h-4 flex-1 rounded-md bg-surface-tertiary opacity-70" />
            <Skeleton className="size-9 shrink-0 rounded-full bg-surface-tertiary opacity-70" />
          </View>
        ))}
      </View>
    </Card>
  );
}
