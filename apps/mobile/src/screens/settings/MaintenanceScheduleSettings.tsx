import type { MaintenanceScheduleView } from '@car-can-collector/trpc';
import { View } from 'react-native';

import { MaintenanceScheduleRow } from '@/screens/settings/MaintenanceScheduleRow';
import { SettingsCard } from '@/screens/settings/SettingsCard';

export function MaintenanceScheduleSettings({ schedules }: { schedules: MaintenanceScheduleView[] }) {
  return (
    <SettingsCard title="정비 주기">
      {schedules.map((schedule) => (
        <View
          className="border-t border-[var(--separator)]"
          key={`${schedule.type}-${schedule.intervalKm}-${schedule.warningKm}-${schedule.enabled}`}
        >
          <MaintenanceScheduleRow schedule={schedule} />
        </View>
      ))}
    </SettingsCard>
  );
}
