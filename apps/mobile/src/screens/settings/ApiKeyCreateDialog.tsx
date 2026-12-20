import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from 'heroui-native';
import { useState } from 'react';

import { useTRPC } from '@/api/collector-query';
import { ApiKeyCreateForm } from '@/screens/settings/ApiKeyCreateForm';
import { ApiKeyReveal } from '@/screens/settings/ApiKeyReveal';
import { SettingsDialog } from '@/screens/settings/SettingsDialog';

export function ApiKeyCreateDialog() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const createApiKey = useMutation(
    trpc.apiKeys.create.mutationOptions({
      onSuccess: () => void queryClient.invalidateQueries(trpc.apiKeys.list.queryFilter()),
    })
  );

  const close = () => {
    setIsOpen(false);
    createApiKey.reset();
  };

  const submit = (name: string) => {
    if (createApiKey.isPending) return;
    createApiKey.mutate({ name });
  };

  return (
    <>
      <Button className="h-10 px-3.5" onPress={() => setIsOpen(true)} variant="tertiary">
        <Button.Label className="text-[13px]">새 키 만들기</Button.Label>
      </Button>
      <SettingsDialog isDismissable={!createApiKey.data} isOpen={isOpen} onClose={close}>
        {createApiKey.data ? (
          <ApiKeyReveal created={createApiKey.data} onDone={close} />
        ) : (
          <ApiKeyCreateForm
            error={createApiKey.error}
            isPending={createApiKey.isPending}
            onCancel={close}
            onSubmit={submit}
          />
        )}
      </SettingsDialog>
    </>
  );
}
