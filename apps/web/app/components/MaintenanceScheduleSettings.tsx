import { MaintenanceScheduleRow } from '@/components/MaintenanceScheduleRow';
import { SettingsCard } from '@/components/SettingsCard';
import type { MaintenanceScheduleView } from '@car-can-collector/trpc';

export function MaintenanceScheduleSettings({ schedules }: { schedules: MaintenanceScheduleView[] }) {
  return (
    <SettingsCard title="정비 주기">
      <ul>
        {schedules.map((schedule) => (
          <li
            className="border-t border-[var(--separator)]"
            key={`${schedule.type}-${schedule.intervalKm}-${schedule.warningKm}-${schedule.enabled}`}
          >
            <MaintenanceScheduleRow schedule={schedule} />
          </li>
        ))}
      </ul>
    </SettingsCard>
  );
}
