import { RECENT_WEEKS } from '@car-can-collector/domain/trip-stats';
import { Card, cn, Skeleton } from 'heroui-native';

import { CardHeading } from '@/components/CardHeading';
import { CHART_HEIGHT_CLASS } from '@/screens/trips/weekly-trend-chart-height';

export function WeeklyTrendCardSkeleton() {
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
