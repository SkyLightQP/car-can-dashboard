import { Card, Skeleton } from 'heroui-native';
import { Text, View } from 'react-native';

import { headingClass } from '@/screens/trips/daily-trip-records-heading';

const SKELETON_ROWS = 7;

export function DailyTripRecordsSkeleton() {
  return (
    <Card className="gap-0 rounded-2xl p-0">
      <Text accessibilityRole="header" className={headingClass}>
        일별 기록
      </Text>
      <View accessibilityLabel="일별 주행 기록 불러오는 중" accessibilityState={{ busy: true }}>
        {Array.from({ length: SKELETON_ROWS }, (_, row) => (
          <View className="min-h-[52px] flex-row items-center gap-4 border-t border-[var(--separator)] px-4" key={row}>
            <Skeleton className="h-4 w-20 rounded-md" />
            <Skeleton className="h-4 flex-1 rounded-md" />
            <Skeleton className="size-9 shrink-0 rounded-full" />
          </View>
        ))}
      </View>
    </Card>
  );
}
