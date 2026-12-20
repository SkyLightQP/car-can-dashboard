import { Chip } from '@heroui/react';

import { maintenanceAlertChip } from '@car-can-collector/domain/maintenance';
import type { StatusLevel } from '@car-can-collector/domain/types/dashboard';

export function AlertChip({ status }: { status: StatusLevel | null }) {
  const chip = maintenanceAlertChip(status);
  return (
    <Chip color={chip.color} size="sm" variant="soft">
      <Chip.Label>{chip.label}</Chip.Label>
    </Chip>
  );
}
