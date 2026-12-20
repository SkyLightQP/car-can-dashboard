import { toneOf } from '@/components/maintenance-alert-tone';
import { cn } from '@/libs/utils';
import type { MaintenanceAlert } from '@car-can-collector/domain/types/dashboard';

export function AlertTrack({ alert, className }: { alert: MaintenanceAlert; className?: string }) {
  return (
    <div aria-hidden className={cn('h-1.5 overflow-hidden rounded-full bg-[var(--separator)]', className)}>
      <div
        className={cn('h-full rounded-full', toneOf(alert.status).barClass)}
        style={{ width: `${(alert.usedShare ?? 0) * 100}%` }}
      />
    </div>
  );
}
