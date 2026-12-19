import { Card } from '@heroui/react';

import { CardHeading } from '@/components/CardHeading';
import { formatDrivingMinutes } from '@car-can-collector/domain/trip-stats';
import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';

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
    <Card className="gap-3 p-4 sm:gap-4 sm:p-5">
      <CardHeading title="오늘 주행" />
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3 sm:grid-cols-3 lg:grid-cols-5">
        {todayMetricsOf(todayDrive).map(({ term, value, unit }) => (
          <div className="flex flex-col gap-0.5" key={term}>
            <dt className="text-xs text-[var(--muted)] sm:text-[13px]">{term}</dt>
            <dd className="text-[22px] font-semibold tracking-[-0.02em] whitespace-nowrap tabular-nums sm:text-[28px]">
              {value}
              {unit ? (
                <span className="text-xs font-normal tracking-normal text-[var(--muted)] sm:text-[13px]"> {unit}</span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
