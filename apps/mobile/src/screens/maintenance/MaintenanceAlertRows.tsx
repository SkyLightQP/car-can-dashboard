import { maintenanceAlertChip, mostUrgentAlerts } from '@car-can-collector/domain/maintenance';
import type { MaintenanceAlert } from '@car-can-collector/domain/types/dashboard';
import { cn } from 'heroui-native';
import { Text, View } from 'react-native';

import { AlertTrack } from '@/screens/maintenance/AlertTrack';
import { EMPTY_MESSAGE } from '@/screens/maintenance/maintenance-alert-empty-message';
import { toneOf } from '@/screens/maintenance/maintenance-alert-tone';

export function MaintenanceAlertRows({ alerts, limit }: { alerts: MaintenanceAlert[]; limit: number }) {
  const mostUrgent = mostUrgentAlerts(alerts, limit);

  if (mostUrgent.length === 0) {
    return (
      <View className="border-t border-[var(--separator)] py-4">
        <Text className="text-sm font-normal text-[var(--muted)]">{EMPTY_MESSAGE}</Text>
      </View>
    );
  }

  return (
    <View accessibilityLabel="정비 알림 목록">
      {mostUrgent.map((alert) => (
        <View
          accessibilityLabel={`${alert.item} ${alert.dueDescription} ${maintenanceAlertChip(alert.status).label}`}
          accessible
          className="gap-y-1.5 border-t border-[var(--separator)] py-3"
          key={alert.id}
        >
          <View className="flex-row items-center gap-x-5">
            <Text className="min-w-0 flex-1 text-sm leading-normal font-semibold text-foreground" numberOfLines={1}>
              {alert.item}
            </Text>
            <Text
              className={cn(
                'shrink-0 text-right text-[13px] leading-normal font-normal tabular-nums',
                toneOf(alert.status).dueClass
              )}
              numberOfLines={1}
            >
              {alert.dueDescription}
            </Text>
          </View>
          <AlertTrack alert={alert} />
        </View>
      ))}
    </View>
  );
}
