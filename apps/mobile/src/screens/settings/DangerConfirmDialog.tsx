import { useMutation } from '@tanstack/react-query';
import { Button, Dialog } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { withUniwind } from 'uniwind';

import { mutationErrorMessage } from '@/screens/settings/mutation-error-message';
import { SettingsDialog } from '@/screens/settings/SettingsDialog';

const UniwindSvg = withUniwind(Svg);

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
            <UniwindSvg
              aria-hidden
              className="size-5"
              colorClassName="accent-[var(--danger-soft-foreground)]"
              fill="none"
              viewBox="0 0 16 16"
            >
              <Path
                clipRule="evenodd"
                d="M8 13.5a5.5 5.5 0 1 0 0-11a5.5 5.5 0 0 0 0 11M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14m1-4.5a1 1 0 1 1-2 0a1 1 0 0 1 2 0M8.75 5a.75.75 0 0 0-1.5 0v2.5a.75.75 0 0 0 1.5 0z"
                fill="currentColor"
                fillRule="evenodd"
              />
            </UniwindSvg>
          </View>
          <Dialog.Title className="text-base font-medium text-foreground">{heading}</Dialog.Title>
        </View>
        <View className="mt-2 py-[3px]">
          <Text className="text-sm font-normal text-[var(--muted)]">{message}</Text>
          {confirmation.error ? (
            <Text className="mt-2 text-sm font-normal text-[var(--danger)]">
              {mutationErrorMessage(confirmation.error)}
            </Text>
          ) : null}
        </View>
        <View className="mt-5 flex-row items-center justify-end gap-2">
          <Button onPress={close} variant="tertiary">
            {cancelLabel}
          </Button>
          <Button onPress={confirm} variant="danger">
            {actionLabel}
          </Button>
        </View>
      </SettingsDialog>
    </>
  );
}
