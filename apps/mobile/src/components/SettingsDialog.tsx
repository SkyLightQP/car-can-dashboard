import { Dialog } from 'heroui-native';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView } from 'react-native';

interface SettingsDialogProps {
  isOpen: boolean;
  isDismissable?: boolean;
  onClose: () => void;
  children: ReactNode;
}

export function SettingsDialog({ isOpen, isDismissable = true, onClose, children }: SettingsDialogProps) {
  const closeWhenDismissed = (open: boolean) => {
    if (!open && isDismissable) onClose();
  };

  return (
    <Dialog className="contents" isOpen={isOpen} onOpenChange={closeWhenDismissed}>
      <Dialog.Portal className="justify-end px-4 pt-4 pb-[calc(16px+env(safe-area-inset-bottom))]">
        <Dialog.Overlay isCloseOnPress={false} />
        <KeyboardAvoidingView behavior="padding">
          <Dialog.Content className="p-6" isSwipeable={false}>
            {children}
          </Dialog.Content>
        </KeyboardAvoidingView>
      </Dialog.Portal>
    </Dialog>
  );
}
