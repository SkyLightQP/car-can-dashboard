import type { MaintenanceRecordView } from '@car-can-collector/trpc';
import { Dialog } from 'heroui-native';
import { type ReactElement, useState } from 'react';

import { BottomModalContent } from '@/screens/maintenance/BottomModal';
import { useMaintenanceIntent } from '@/screens/maintenance/maintenance-actions';
import { MaintenanceRecordForm } from '@/screens/maintenance/MaintenanceRecordForm';

interface MaintenanceRecordModalProps {
  trigger: ReactElement;
  record?: MaintenanceRecordView;
  defaultOdometerKm: number | null;
}

export function MaintenanceRecordModal({ trigger, record, defaultOdometerKm }: MaintenanceRecordModalProps) {
  const saveRecord = useMaintenanceIntent();
  const [isOpen, setIsOpen] = useState(false);

  const changeOpen = (next: boolean) => {
    if (!next) saveRecord.reset();
    setIsOpen(next);
  };

  return (
    <Dialog className="contents" isOpen={isOpen} onOpenChange={changeOpen}>
      <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>
      <BottomModalContent>
        <MaintenanceRecordForm
          defaultOdometerKm={defaultOdometerKm}
          onDone={() => changeOpen(false)}
          record={record}
          saveRecord={saveRecord}
        />
        <Dialog.Close className="absolute top-4 right-4 size-6 rounded-xl" iconProps={{ size: 16 }} />
      </BottomModalContent>
    </Dialog>
  );
}
