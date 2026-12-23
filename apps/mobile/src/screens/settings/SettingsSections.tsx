import { sortByMaintenanceType } from '@car-can-collector/domain/maintenance';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';

import { useTRPC } from '@/api/collector-query';
import { DataLoadError } from '@/components/DataLoadError';
import { ApiKeySettings } from '@/screens/settings/ApiKeySettings';
import { MaintenanceScheduleSettings } from '@/screens/settings/MaintenanceScheduleSettings';
import { OAuthConnectionSettings } from '@/screens/settings/OAuthConnectionSettings';
import { SettingsSkeleton } from '@/screens/settings/SettingsSkeleton';
import { VehicleSettings } from '@/screens/settings/VehicleSettings';

export function SettingsSections() {
  const trpc = useTRPC();
  const isFocused = useIsFocused();
  const vehicleSettings = useQuery(trpc.settings.vehicle.get.queryOptions(undefined, { enabled: isFocused }));
  const schedules = useQuery(
    trpc.maintenance.schedules.list.queryOptions(undefined, { select: sortByMaintenanceType, enabled: isFocused })
  );
  const apiKeys = useQuery(trpc.apiKeys.list.queryOptions(undefined, { enabled: isFocused }));
  const oauthConnections = useQuery(trpc.oauthConnections.list.queryOptions(undefined, { enabled: isFocused }));

  if (vehicleSettings.isError || schedules.isError || apiKeys.isError || oauthConnections.isError) {
    return <DataLoadError />;
  }

  if (!vehicleSettings.data || !schedules.data || !apiKeys.data || !oauthConnections.data) {
    return <SettingsSkeleton />;
  }

  return (
    <>
      <VehicleSettings
        key={`${vehicleSettings.data.model}-${vehicleSettings.data.plateNumber}-${vehicleSettings.data.recommendedTirePsi}`}
        settings={vehicleSettings.data}
      />
      <MaintenanceScheduleSettings schedules={schedules.data} />
      <ApiKeySettings apiKeys={apiKeys.data} />
      <OAuthConnectionSettings connections={oauthConnections.data} />
    </>
  );
}
