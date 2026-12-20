import { Skeleton } from 'heroui-native';
import { View } from 'react-native';

export function SettingsListRowSkeleton() {
  return (
    <View className="min-h-16 flex-row items-center gap-3 border-t border-[var(--separator)] px-4 py-2">
      <View className="flex-1 flex-col gap-1.5">
        <Skeleton className="h-4 w-28 rounded-md" />
        <Skeleton className="h-3.5 w-40 rounded-md" />
      </View>
      <Skeleton className="h-4 w-10 rounded-md" />
    </View>
  );
}
