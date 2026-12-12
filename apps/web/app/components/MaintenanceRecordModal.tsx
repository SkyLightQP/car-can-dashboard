import { Modal, useOverlayState } from '@heroui/react';
import type { ReactNode } from 'react';

import { MaintenanceRecordForm } from '@/components/MaintenanceRecordForm';
import type { MaintenanceRecordView } from '@car-can-collector/trpc';

interface MaintenanceRecordModalProps {
  trigger: ReactNode;
  record?: MaintenanceRecordView;
  defaultOdometerKm: number | null;
}

export function MaintenanceRecordModal({ trigger, record, defaultOdometerKm }: MaintenanceRecordModalProps) {
  const state = useOverlayState();

  return (
    <Modal state={state}>
      {trigger}
      <Modal.Backdrop>
        <Modal.Container size="md">
          <Modal.Dialog>
            <Modal.CloseTrigger />
            <MaintenanceRecordForm defaultOdometerKm={defaultOdometerKm} onDone={state.close} record={record} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
