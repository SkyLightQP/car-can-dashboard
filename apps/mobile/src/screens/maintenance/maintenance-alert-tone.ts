import type { StatusLevel } from '@car-can-collector/domain/types/dashboard';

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

export function toneOf(status: StatusLevel | null): AlertTone {
  return status ? toneByStatus[status] : unknownTone;
}
