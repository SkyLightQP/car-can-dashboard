import type { MaintenanceAlert } from '@car-can-collector/domain/types/dashboard';
import { cn } from 'heroui-native';
import { View } from 'react-native';

import { toneOf } from '@/screens/maintenance/maintenance-alert-tone';

export function AlertTrack({ alert }: { alert: MaintenanceAlert }) {
  return (
    <View className="h-1.5 overflow-hidden rounded-full bg-[var(--separator)]">
      <View
        className={cn('h-full rounded-full', toneOf(alert.status).barClass)}
        style={{ width: `${(alert.usedShare ?? 0) * 100}%` }}
      />
    </View>
  );
}
