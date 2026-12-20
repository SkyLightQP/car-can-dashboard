import { Card, Skeleton } from 'heroui-native';
import { Text, View } from 'react-native';

const SKELETON_ALERT_CARDS = 3;

const SKELETON_RECORD_ROWS = 4;

export function MaintenanceSkeleton() {
  return (
    <>
      <View className="px-1">
        <Skeleton className="h-12 w-full rounded-3xl" />
      </View>
      <View className="flex-col gap-2.5">
        {Array.from({ length: SKELETON_ALERT_CARDS }, (_, card) => (
          <Card className="gap-2 rounded-2xl p-4" key={card}>
            <Skeleton className="h-5 w-28 rounded-md" />
            <Skeleton className="h-8 w-40 rounded-md" />
            <Skeleton className="h-1.5 w-full rounded-full" />
            <Skeleton className="h-4 w-52 rounded-md" />
          </Card>
        ))}
      </View>
      <Card
        accessibilityLabel="정비 이력 불러오는 중"
        accessibilityState={{ busy: true }}
        className="gap-0 rounded-2xl px-0 py-1"
      >
        <View className="px-4 pt-3 pb-1">
          <Text accessibilityRole="header" className="text-[15px] leading-normal font-semibold text-foreground">
            정비 이력
          </Text>
        </View>
        {Array.from({ length: SKELETON_RECORD_ROWS }, (_, row) => (
          <View className="min-h-[60px] flex-row items-center gap-3 border-t border-[var(--separator)] px-4" key={row}>
            <Skeleton className="h-4 w-14 rounded-md" />
            <Skeleton className="h-4 flex-1 rounded-md" />
          </View>
        ))}
      </Card>
    </>
  );
}
