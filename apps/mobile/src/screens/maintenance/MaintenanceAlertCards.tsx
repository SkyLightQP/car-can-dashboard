import { maintenanceAlertChip } from '@car-can-collector/domain/maintenance';
import type { MaintenanceAlert } from '@car-can-collector/domain/types/dashboard';
import { Card, cn } from 'heroui-native';
import { Text, View } from 'react-native';

import { StatusChip } from '@/components/StatusChip';
import { AlertTrack } from '@/screens/maintenance/AlertTrack';
import { EMPTY_MESSAGE } from '@/screens/maintenance/maintenance-alert-empty-message';
import { toneOf } from '@/screens/maintenance/maintenance-alert-tone';

export function MaintenanceAlertCards({ alerts }: { alerts: MaintenanceAlert[] }) {
  if (alerts.length === 0) {
    return (
      <Card className="rounded-2xl p-5">
        <Text className="text-sm font-normal text-[var(--muted)]">{EMPTY_MESSAGE}</Text>
      </Card>
    );
  }

  return (
    <View accessibilityLabel="정비 알림" className="flex-col gap-2.5">
      {alerts.map((alert) => (
        <Card className="gap-2 rounded-2xl p-4" key={alert.id}>
          <View className="flex-row items-center justify-between gap-2">
            <Text className="shrink text-sm leading-normal font-semibold text-foreground">{alert.item}</Text>
            <StatusChip {...maintenanceAlertChip(alert.status)} />
          </View>
          <Text className={cn('text-2xl font-semibold tracking-[-0.48px] tabular-nums', toneOf(alert.status).dueClass)}>
            {alert.dueDescription}
          </Text>
          <AlertTrack alert={alert} />
          <Text className="text-xs font-normal text-[var(--muted)] tabular-nums">{alert.lastServiceDescription}</Text>
        </Card>
      ))}
    </View>
  );
}
