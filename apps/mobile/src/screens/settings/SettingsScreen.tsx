import { sortByMaintenanceType } from '@car-can-collector/domain/maintenance';
import { useQuery } from '@tanstack/react-query';
import { Card } from 'heroui-native';
import { View } from 'react-native';

import { useTRPC } from '@/api/collector-query';
import { DataLoadError } from '@/components/DataLoadError';
import { LogoutButton } from '@/components/LogoutButton';
import { TabScreen } from '@/components/TabScreen';
import { ThemeToggle } from '@/components/ThemeToggle';
import { ApiKeySettings } from '@/screens/settings/ApiKeySettings';
import { MaintenanceScheduleSettings } from '@/screens/settings/MaintenanceScheduleSettings';
import { OAuthConnectionSettings } from '@/screens/settings/OAuthConnectionSettings';

export function SettingsScreen() {
  const trpc = useTRPC();
  const schedules = useQuery(
    trpc.maintenance.schedules.list.queryOptions(undefined, { select: sortByMaintenanceType })
  );
  const apiKeys = useQuery(trpc.apiKeys.list.queryOptions());
  const oauthConnections = useQuery(trpc.oauthConnections.list.queryOptions());

  if (schedules.isError || apiKeys.isError || oauthConnections.isError) {
    return (
      <TabScreen>
        <DataLoadError />
      </TabScreen>
    );
  }

  if (!schedules.data || !apiKeys.data || !oauthConnections.data) return <TabScreen>{null}</TabScreen>;

  return (
    <TabScreen>
      <View className="flex flex-col gap-3">
        <MaintenanceScheduleSettings schedules={schedules.data} />
        <ApiKeySettings apiKeys={apiKeys.data} />
        <OAuthConnectionSettings connections={oauthConnections.data} />
        <Card className="gap-0 rounded-2xl p-0">
          <ThemeToggle variant="row" />
          <View className="-mt-px h-px bg-[var(--separator)]" />
          <LogoutButton />
        </Card>
      </View>
    </TabScreen>
  );
}
