import { AlertDialog, Button, useOverlayState } from '@heroui/react';

import { OAuthConnectionRevokeConfirm } from '@/components/OAuthConnectionRevokeConfirm';
import type { OAuthConnectionView } from '@car-can-collector/trpc';

export function OAuthConnectionRevokeDialog({ connection }: { connection: OAuthConnectionView }) {
  const state = useOverlayState();

  return (
    <>
      <Button
        className="h-11 min-w-0 px-3 text-[13px] font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)]"
        onPress={state.open}
        variant="ghost"
      >
        권한 취소
      </Button>
      <AlertDialog.Backdrop isOpen={state.isOpen} onOpenChange={state.setOpen}>
        <AlertDialog.Container>
          <AlertDialog.Dialog className="sm:max-w-[400px]">
            <OAuthConnectionRevokeConfirm connection={connection} onDone={state.close} />
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </>
  );
}
