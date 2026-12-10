import { AlertDialog, Button, useOverlayState } from '@heroui/react';

import { ApiKeyDeleteConfirm } from '@/components/ApiKeyDeleteConfirm';
import type { ApiKeyView } from '@car-can-collector/trpc';

export function ApiKeyDeleteDialog({ apiKey }: { apiKey: ApiKeyView }) {
  const state = useOverlayState();

  return (
    <>
      <Button
        className="h-11 min-w-0 px-3 text-[13px] font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)]"
        onPress={state.open}
        variant="ghost"
      >
        삭제
      </Button>
      <AlertDialog.Backdrop isOpen={state.isOpen} onOpenChange={state.setOpen}>
        <AlertDialog.Container>
          <AlertDialog.Dialog className="sm:max-w-[400px]">
            <ApiKeyDeleteConfirm apiKey={apiKey} onDone={state.close} />
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </>
  );
}
