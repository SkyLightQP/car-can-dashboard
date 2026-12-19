import { formatDrivingMinutes } from '@car-can-collector/domain/trip-stats';
import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';
import { Card } from 'heroui-native';
import { Text, View } from 'react-native';

import { CardHeading } from '@/components/CardHeading';

interface TodayMetric {
  term: string;
  value: string;
  unit?: string;
}

function todayMetricsOf(todayDrive: DailyTrip | null): TodayMetric[] {
  if (!todayDrive) {
    return [
      { term: '주행거리', value: '-' },
      { term: '주행시간', value: '-' },
      { term: '최고 속도', value: '-' },
      { term: '평균 속도', value: '-' },
      { term: '연비', value: '-' },
    ];
  }

  return [
    { term: '주행거리', value: todayDrive.distanceKm.toFixed(1), unit: 'km' },
    { term: '주행시간', value: formatDrivingMinutes(todayDrive.drivingMinutes) },
    { term: '최고 속도', value: String(todayDrive.maxSpeedKph), unit: 'km/h' },
    { term: '평균 속도', value: String(todayDrive.avgSpeedKph), unit: 'km/h' },
    todayDrive.fuelEconomyKmPerL === undefined
      ? { term: '연비', value: '-' }
      : { term: '연비', value: todayDrive.fuelEconomyKmPerL.toFixed(1), unit: 'km/L' },
  ];
}

export function TodayDriveCard({ todayDrive }: { todayDrive: DailyTrip | null }) {
  return (
    <Card className="gap-3 rounded-2xl p-4">
      <CardHeading title="오늘 주행" />
      <View className="flex-row flex-wrap gap-x-4 gap-y-3">
        {todayMetricsOf(todayDrive).map(({ term, value, unit }) => (
          <View className="grow basis-[40%] flex-col gap-0.5" key={term}>
            <Text className="text-xs font-normal text-[var(--muted)]">{term}</Text>
            <Text className="text-[22px] leading-normal font-semibold tracking-[-0.44px] text-foreground tabular-nums">
              {value}
              {unit ? (
                <Text className="text-[12px] font-normal tracking-normal text-[var(--muted)]"> {unit}</Text>
              ) : null}
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
}
