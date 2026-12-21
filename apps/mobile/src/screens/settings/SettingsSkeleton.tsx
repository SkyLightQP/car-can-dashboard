import { Skeleton } from 'heroui-native';
import { View } from 'react-native';

import { AppPreferencesCard } from '@/screens/settings/AppPreferencesCard';
import { SettingsCard } from '@/screens/settings/SettingsCard';
import { SettingsListRowSkeleton } from '@/screens/settings/SettingsListRowSkeleton';

const SKELETON_SCHEDULE_ROWS = 3;

export function SettingsSkeleton() {
  return (
    <View accessibilityLabel="설정 불러오는 중" accessibilityState={{ busy: true }} className="flex flex-col gap-3">
      <SettingsCard title="차량 정보">
        <View className="flex-col gap-2.5 border-t border-[var(--separator)] px-4 py-3.5">
          <Skeleton className="h-16 rounded-xl" />
          <View className="flex-row gap-2">
            <Skeleton className="h-16 flex-1 rounded-xl" />
            <Skeleton className="h-16 flex-1 rounded-xl" />
          </View>
        </View>
      </SettingsCard>
      <SettingsCard title="정비 주기">
        {Array.from({ length: SKELETON_SCHEDULE_ROWS }, (_, row) => (
          <View className="flex-col gap-2.5 border-t border-[var(--separator)] px-4 py-3.5" key={row}>
            <View className="min-h-11 flex-row items-center justify-between gap-3">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="h-5 w-10 rounded-full" />
            </View>
            <View className="flex-row gap-2">
              <Skeleton className="h-16 flex-1 rounded-xl" />
              <Skeleton className="h-16 flex-1 rounded-xl" />
            </View>
          </View>
        ))}
      </SettingsCard>
      <SettingsCard title="API 키">
        <SettingsListRowSkeleton />
      </SettingsCard>
      <SettingsCard title="연결된 앱">
        <SettingsListRowSkeleton />
      </SettingsCard>
      <AppPreferencesCard />
    </View>
  );
}
