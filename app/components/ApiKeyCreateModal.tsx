import { Button, Modal, useOverlayState } from '@heroui/react';

import { ApiKeyCreateForm } from '@/components/ApiKeyCreateForm';

export function ApiKeyCreateModal() {
  const state = useOverlayState();

  return (
    <Modal state={state}>
      <Button className="h-10 px-3.5 text-[13px]" variant="tertiary">
        새 키 만들기
      </Button>
      <Modal.Backdrop isDismissable={false}>
        <Modal.Container size="md">
          <Modal.Dialog>
            <ApiKeyCreateForm onDone={state.close} />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
