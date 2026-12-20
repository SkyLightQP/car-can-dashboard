import { statusLabel } from '@car-can-collector/domain/status';
import type { StatusLevel } from '@car-can-collector/domain/types/dashboard';

const tireStatusTextClass: Record<StatusLevel, string | null> = {
  normal: null,
  warning: 'text-[var(--warning)]',
  critical: 'text-[var(--danger)]',
};

export function TireStatusText({ status }: { status: StatusLevel | null }) {
  const textClass = status ? tireStatusTextClass[status] : null;
  if (!status || !textClass) return null;

  return <span className={`font-semibold ${textClass}`}>{` · ${statusLabel(status)}`}</span>;
}
