import { sortByMaintenanceType } from '@car-can-collector/domain/maintenance';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { Card, Skeleton } from 'heroui-native';
import { View } from 'react-native';

import { useTRPC } from '@/api/collector-query';
import { DataLoadError } from '@/components/DataLoadError';
import { LogoutButton } from '@/components/LogoutButton';
import { TabScreen } from '@/components/TabScreen';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ApiKeySettings } from '@/screens/settings/ApiKeySettings';
import { MaintenanceScheduleSettings } from '@/screens/settings/MaintenanceScheduleSettings';
import { OAuthConnectionSettings } from '@/screens/settings/OAuthConnectionSettings';
import { SettingsCard } from '@/screens/settings/SettingsCard';

const SKELETON_SCHEDULE_ROWS = 3;

export function SettingsScreen() {
  const trpc = useTRPC();
  const isFocused = useIsFocused();
  const schedules = useQuery(
    trpc.maintenance.schedules.list.queryOptions(undefined, { select: sortByMaintenanceType, enabled: isFocused })
  );
  const apiKeys = useQuery(trpc.apiKeys.list.queryOptions(undefined, { enabled: isFocused }));
  const oauthConnections = useQuery(trpc.oauthConnections.list.queryOptions(undefined, { enabled: isFocused }));

  if (schedules.isError || apiKeys.isError || oauthConnections.isError) {
    return (
      <TabScreen>
        <DataLoadError />
      </TabScreen>
    );
  }

  if (!schedules.data || !apiKeys.data || !oauthConnections.data) {
    return (
      <TabScreen>
        <SettingsSkeleton />
      </TabScreen>
    );
  }

  return (
    <TabScreen>
      <View className="flex flex-col gap-3">
        <MaintenanceScheduleSettings schedules={schedules.data} />
        <ApiKeySettings apiKeys={apiKeys.data} />
        <OAuthConnectionSettings connections={oauthConnections.data} />
        <AppPreferencesCard />
      </View>
    </TabScreen>
  );
}

function AppPreferencesCard() {
  return (
    <Card className="gap-0 rounded-2xl p-0">
      <ThemeToggle variant="row" />
      <View className="-mt-px h-px bg-[var(--separator)]" />
      <LogoutButton />
    </Card>
  );
}

function SettingsListRowSkeleton() {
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

function SettingsSkeleton() {
  return (
    <View accessibilityLabel="설정 불러오는 중" accessibilityState={{ busy: true }} className="flex flex-col gap-3">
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
