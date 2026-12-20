import { Button } from '@heroui/react';

import { PencilIcon } from '@/components/icons/PencilIcon';
import { MaintenanceRecordDeleteDialog } from '@/components/MaintenanceRecordDeleteDialog';
import { MaintenanceRecordModal } from '@/components/MaintenanceRecordModal';
import { formatMonthDay } from '@car-can-collector/domain/datetime';
import { describeRecordDetails } from '@car-can-collector/domain/maintenance';
import type { MaintenanceRecordView } from '@car-can-collector/trpc';

interface MaintenanceRecordRowProps {
  record: MaintenanceRecordView;
  defaultOdometerKm: number | null;
}

export function MaintenanceRecordRow({ record, defaultOdometerKm }: MaintenanceRecordRowProps) {
  const details = describeRecordDetails(record);

  return (
    <div className="flex min-h-[60px] items-center gap-3 py-1.5 pr-1 pl-4 sm:gap-4 sm:pr-2 sm:pl-5">
      <time
        className="w-14 shrink-0 text-xs whitespace-nowrap text-[var(--muted)] tabular-nums sm:text-[13px]"
        dateTime={record.performedOn}
      >
        {formatMonthDay(record.performedOn)}
      </time>
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate font-medium" title={record.item}>
          {record.item}
        </span>
        {details ? (
          <span className="truncate text-xs text-[var(--muted)] tabular-nums" title={details}>
            {details}
          </span>
        ) : null}
      </div>
      <div className="flex shrink-0 items-center">
        <MaintenanceRecordModal
          defaultOdometerKm={defaultOdometerKm}
          record={record}
          trigger={
            <Button
              aria-label={`${record.item} 수정`}
              className="size-11 text-[var(--muted)]"
              isIconOnly
              variant="ghost"
            >
              <PencilIcon className="size-4" />
            </Button>
          }
        />
        <MaintenanceRecordDeleteDialog record={record} />
      </div>
    </div>
  );
}
