import { Card, Chip } from '@heroui/react';

import { maintenanceAlertChip, mostUrgentAlerts } from '@car-can-collector/domain/maintenance';
import { cn } from '@/libs/utils';
import type { MaintenanceAlert, StatusLevel } from '@car-can-collector/domain/types/dashboard';

interface AlertTone {
  barClass: string;
  dueClass: string;
}

const toneByStatus: Record<StatusLevel, AlertTone> = {
  critical: { barClass: 'bg-[var(--danger)]', dueClass: 'text-[var(--danger)]' },
  warning: { barClass: 'bg-[var(--warning)]', dueClass: 'text-[var(--warning)]' },
  normal: { barClass: 'bg-[var(--accent)]', dueClass: '' },
};

const unknownTone: AlertTone = { barClass: 'bg-[var(--accent)]', dueClass: '' };

function toneOf(status: StatusLevel | null): AlertTone {
  return status ? toneByStatus[status] : unknownTone;
}

function AlertChip({ status }: { status: StatusLevel | null }) {
  const chip = maintenanceAlertChip(status);
  return (
    <Chip color={chip.color} size="sm" variant="soft">
      <Chip.Label>{chip.label}</Chip.Label>
    </Chip>
  );
}

function AlertTrack({ alert, className }: { alert: MaintenanceAlert; className?: string }) {
  return (
    <div aria-hidden className={cn('h-1.5 overflow-hidden rounded-full bg-[var(--separator)]', className)}>
      <div
        className={cn('h-full rounded-full', toneOf(alert.status).barClass)}
        style={{ width: `${(alert.usedShare ?? 0) * 100}%` }}
      />
    </div>
  );
}

const EMPTY_MESSAGE = '활성화된 정비 알림이 없습니다.';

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

export function MaintenanceAlertCards({ alerts }: { alerts: MaintenanceAlert[] }) {
  if (alerts.length === 0) {
    return <Card className="p-5 text-sm text-[var(--muted)]">{EMPTY_MESSAGE}</Card>;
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
