import { Card } from '@heroui/react';

import { NO_MAINTENANCE_ALERTS_MESSAGE } from '@car-can-collector/domain/maintenance';
import { AlertChip } from '@/components/AlertChip';
import { AlertTrack } from '@/components/AlertTrack';
import { toneOf } from '@/components/maintenance-alert-tone';
import { cn } from '@/libs/utils';
import type { MaintenanceAlert } from '@car-can-collector/domain/types/dashboard';

export function MaintenanceAlertCards({ alerts }: { alerts: MaintenanceAlert[] }) {
  if (alerts.length === 0) {
    return <Card className="p-5 text-sm text-[var(--muted)]">{NO_MAINTENANCE_ALERTS_MESSAGE}</Card>;
  }

  return (
    <ul aria-label="정비 알림" className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:gap-3 xl:grid-cols-3">
      {alerts.map((alert) => (
        <li key={alert.id}>
          <Card className="h-full gap-2 p-4 sm:gap-3 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold">{alert.item}</span>
              <AlertChip status={alert.status} />
            </div>
            <span
              className={cn(
                'text-2xl font-semibold tracking-[-0.02em] tabular-nums sm:text-[26px]',
                toneOf(alert.status).dueClass
              )}
            >
              {alert.dueDescription}
            </span>
            <AlertTrack alert={alert} />
            <span className="text-xs text-[var(--muted)] tabular-nums">{alert.lastServiceDescription}</span>
          </Card>
        </li>
      ))}
    </ul>
  );
}
