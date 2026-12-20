import { formatDrivingMinutes, hasDrivingTime } from '@car-can-collector/domain/trip-stats';
import { cn } from 'heroui-native';
import { Text, View } from 'react-native';

import type { DailyTripRowProps } from '@/screens/trips/daily-trip-row-props';
import { ReplayButton } from '@/screens/trips/ReplayButton';

export function DailyTripRow({ trip, isSelected, onReplay }: DailyTripRowProps) {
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
