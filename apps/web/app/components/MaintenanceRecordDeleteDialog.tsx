import { AlertDialog, Button, useOverlayState } from '@heroui/react';

import { TrashIcon } from '@/components/icons/TrashIcon';
import { MaintenanceRecordDeleteConfirm } from '@/components/MaintenanceRecordDeleteConfirm';
import type { MaintenanceRecordView } from '@car-can-collector/trpc';

export function MaintenanceRecordDeleteDialog({ record }: { record: MaintenanceRecordView }) {
  const state = useOverlayState();

  return (
    <>
      <Button
        aria-label={`${record.item} 삭제`}
        className="size-11 text-[var(--muted)] hover:text-[var(--danger)]"
        isIconOnly
        onPress={state.open}
        variant="ghost"
      >
        <TrashIcon className="size-4" />
      </Button>
      <AlertDialog.Backdrop isOpen={state.isOpen} onOpenChange={state.setOpen}>
        <AlertDialog.Container>
          <AlertDialog.Dialog className="sm:max-w-[400px]">
            <MaintenanceRecordDeleteConfirm onDone={state.close} record={record} />
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </>
  );
}
