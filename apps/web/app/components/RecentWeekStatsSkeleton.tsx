import { Card, Skeleton } from '@heroui/react';

import { STAT_LABELS } from '@/components/trip-stat-labels';

export function RecentWeekStatsSkeleton() {
  return STAT_LABELS.map((label) => (
    <Card className="gap-2 p-4 sm:p-5" key={label}>
      <span className="text-xs text-[var(--muted)] sm:text-[13px]">{label}</span>
      <Skeleton className="h-7 w-24 rounded-md sm:h-8" />
    </Card>
  ));
}
