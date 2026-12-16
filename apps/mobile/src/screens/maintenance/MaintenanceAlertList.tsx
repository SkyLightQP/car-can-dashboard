import { maintenanceAlertChip, mostUrgentAlerts } from '@car-can-collector/domain/maintenance';
import type { MaintenanceAlert, StatusLevel } from '@car-can-collector/domain/types/dashboard';
import { Card, Chip, cn } from 'heroui-native';
import { Text, View } from 'react-native';

interface AlertTone {
  barClass: string;
  dueClass: string;
}

const toneByStatus: Record<StatusLevel, AlertTone> = {
  critical: { barClass: 'bg-[var(--danger)]', dueClass: 'text-[var(--danger)]' },
  warning: { barClass: 'bg-[var(--warning)]', dueClass: 'text-[var(--warning)]' },
  normal: { barClass: 'bg-[var(--accent)]', dueClass: 'text-foreground' },
};

const unknownTone: AlertTone = { barClass: 'bg-[var(--accent)]', dueClass: 'text-foreground' };

function toneOf(status: StatusLevel | null): AlertTone {
  return status ? toneByStatus[status] : unknownTone;
}

function AlertChip({ status }: { status: StatusLevel | null }) {
  const chip = maintenanceAlertChip(status);
  return (
    <Chip className="h-5 self-center rounded-full px-1 py-0" color={chip.color} size="sm" variant="soft">
      <Chip.Label className="px-0.5 text-xs leading-5 font-semibold">{chip.label}</Chip.Label>
    </Chip>
  );
}

function AlertTrack({ alert }: { alert: MaintenanceAlert }) {
  return (
    <View className="h-1.5 overflow-hidden rounded-full bg-[var(--separator)]">
      <View
        className={cn('h-full rounded-full', toneOf(alert.status).barClass)}
        style={{ width: `${(alert.usedShare ?? 0) * 100}%` }}
      />
    </View>
  );
}

const EMPTY_MESSAGE = '활성화된 정비 알림이 없습니다.';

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
            <AlertChip status={alert.status} />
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
