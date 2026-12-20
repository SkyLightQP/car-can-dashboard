import { useMutation } from '@tanstack/react-query';
import { Button, Dialog } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { toCollectorErrorMessage } from '@/api/collector-error';
import { DangerIcon } from '@/components/icons/DangerIcon';
import { PendingButton } from '@/components/PendingButton';
import { SettingsDialog } from '@/screens/settings/SettingsDialog';

interface DangerConfirmDialogProps {
  actionLabel: string;
  cancelLabel: string;
  heading: string;
  message: string;
  onConfirm: () => Promise<unknown>;
}

export function DangerConfirmDialog({
  actionLabel,
  cancelLabel,
  heading,
  message,
  onConfirm,
}: DangerConfirmDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const confirmation = useMutation({ mutationFn: onConfirm, onSuccess: () => setIsOpen(false) });

  const close = () => {
    setIsOpen(false);
    confirmation.reset();
  };

  const confirm = () => {
    if (confirmation.isPending) return;
    confirmation.mutate();
  };

  return (
    <>
      <Button className="h-11 min-w-0 px-3" onPress={() => setIsOpen(true)} variant="ghost">
        <Button.Label className="text-[13px] font-semibold text-[var(--danger)]">{actionLabel}</Button.Label>
      </Button>
      <SettingsDialog isOpen={isOpen} onClose={close}>
        <View className="gap-3">
          <View className="size-10 items-center justify-center rounded-full bg-[var(--danger-soft)]">
            <DangerIcon className="size-5" colorClassName="accent-[var(--danger-soft-foreground)]" />
          </View>
          <Dialog.Title className="text-base font-medium text-foreground">{heading}</Dialog.Title>
        </View>
        <View className="mt-2 py-[3px]">
          <Text className="text-sm font-normal text-[var(--muted)]">{message}</Text>
          {confirmation.error ? (
            <Text className="mt-2 text-sm font-normal text-[var(--danger)]">
              {toCollectorErrorMessage(confirmation.error)}
            </Text>
          ) : null}
        </View>
        <View className="mt-5 flex-row items-center justify-end gap-2">
          <Button onPress={close} variant="tertiary">
            {cancelLabel}
          </Button>
          <PendingButton isPending={confirmation.isPending} onPress={confirm} variant="danger">
            {actionLabel}
          </PendingButton>
        </View>
      </SettingsDialog>
    </>
  );
}
