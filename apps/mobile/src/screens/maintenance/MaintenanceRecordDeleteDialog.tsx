import type { MaintenanceRecordView } from '@car-can-collector/trpc';
import { Button, Dialog } from 'heroui-native';
import { useState } from 'react';

import { TrashIcon } from '@/components/icons/TrashIcon';
import { BottomModalContent } from '@/screens/maintenance/BottomModal';
import { useMaintenanceIntent } from '@/screens/maintenance/maintenance-actions';
import { MaintenanceRecordDeleteConfirm } from '@/screens/maintenance/MaintenanceRecordDeleteConfirm';

export function MaintenanceRecordDeleteDialog({ record }: { record: MaintenanceRecordView }) {
  const deleteRecord = useMaintenanceIntent();
  const [isOpen, setIsOpen] = useState(false);

  const changeOpen = (next: boolean) => {
    if (!next) deleteRecord.reset();
    setIsOpen(next);
  };

  return (
    <Dialog className="contents" isOpen={isOpen} onOpenChange={changeOpen}>
      <Dialog.Trigger asChild>
        <Button accessibilityLabel={`${record.item} 삭제`} className="size-11" isIconOnly variant="ghost">
          <TrashIcon className="size-4" colorClassName="accent-[var(--muted)]" />
        </Button>
      </Dialog.Trigger>
      <BottomModalContent>
        <MaintenanceRecordDeleteConfirm deleteRecord={deleteRecord} onDone={() => changeOpen(false)} record={record} />
      </BottomModalContent>
    </Dialog>
  );
}
