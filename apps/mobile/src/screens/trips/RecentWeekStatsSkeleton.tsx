import { Card, cn, Skeleton } from 'heroui-native';
import { Text } from 'react-native';

import { RECENT_WEEK_STAT_LABELS } from '@car-can-collector/domain/trip-stats';
import { STAT_GRID_CELL_CLASS } from '@/screens/trips/recent-week-stat-cells';

export function RecentWeekStatsSkeleton() {
  return RECENT_WEEK_STAT_LABELS.map((label) => (
    <Card className={cn('gap-2 rounded-2xl p-4', STAT_GRID_CELL_CLASS)} key={label}>
      <Text className="text-xs font-normal text-[var(--muted)]">{label}</Text>
      <Skeleton className="h-7 w-24 rounded-md" />
    </Card>
  ));
}
