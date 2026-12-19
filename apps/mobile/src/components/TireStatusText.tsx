import { statusLabel } from '@car-can-collector/domain/status';
import type { StatusLevel } from '@car-can-collector/domain/types/dashboard';
import { cn } from 'heroui-native';
import { Text } from 'react-native';

const tireStatusTextClass: Record<StatusLevel, string | null> = {
  normal: null,
  warning: 'text-[var(--warning)]',
  critical: 'text-[var(--danger)]',
};

export function TireStatusText({ status }: { status: StatusLevel | null }) {
  const textClass = status ? tireStatusTextClass[status] : null;
  if (!status || !textClass) return null;

  return <Text className={cn('font-semibold', textClass)}>{` · ${statusLabel(status)}`}</Text>;
}
