import { Card, Skeleton } from '@heroui/react';

import { CardHeading } from '@/components/CardHeading';
import { CHART_HEIGHT_CLASS } from '@/components/weekly-trend-chart-height';
import { RECENT_WEEKS } from '@car-can-collector/domain/trip-stats';

export function WeeklyTrendCardSkeleton() {
  return (
    <Card className="gap-3 p-4 sm:gap-4 sm:p-5">
      <CardHeading
        aside={<Skeleton className="h-6 w-20 rounded-md" />}
        caption={`최근 ${RECENT_WEEKS}주 합계`}
        title="주간 추이"
      />
      <Skeleton className={`w-full rounded-xl ${CHART_HEIGHT_CLASS}`} />
    </Card>
  );
}
