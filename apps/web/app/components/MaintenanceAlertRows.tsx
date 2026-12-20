import { AlertChip } from '@/components/AlertChip';
import { AlertTrack } from '@/components/AlertTrack';
import { EMPTY_MESSAGE } from '@/components/maintenance-alert-empty-message';
import { toneOf } from '@/components/maintenance-alert-tone';
import { mostUrgentAlerts } from '@car-can-collector/domain/maintenance';
import { cn } from '@/libs/utils';
import type { MaintenanceAlert } from '@car-can-collector/domain/types/dashboard';

export function MaintenanceAlertRows({ alerts, limit }: { alerts: MaintenanceAlert[]; limit: number }) {
  const mostUrgent = mostUrgentAlerts(alerts, limit);

  if (mostUrgent.length === 0) {
    return <p className="border-t border-[var(--separator)] py-4 text-sm text-[var(--muted)]">{EMPTY_MESSAGE}</p>;
  }

  return (
    <ul aria-label="정비 알림 목록">
      {mostUrgent.map((alert) => (
        <li
          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-1.5 border-t border-[var(--separator)] py-3 sm:grid-cols-[160px_minmax(0,1fr)_128px_80px] sm:py-3.5"
          key={alert.id}
        >
          <span className="truncate font-semibold" title={alert.item}>
            {alert.item}
          </span>
          <AlertTrack alert={alert} className="col-span-2 row-start-2 sm:col-span-1 sm:row-start-auto" />
          <span className={cn('truncate text-right text-[13px] tabular-nums', toneOf(alert.status).dueClass)}>
            {alert.dueDescription}
          </span>
          <span className="max-sm:sr-only sm:flex sm:justify-end">
            <AlertChip status={alert.status} />
          </span>
        </li>
      ))}
    </ul>
  );
}
