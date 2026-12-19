import { API_KEY_NAME_MAX_LENGTH } from '@car-can-collector/domain/api-key';
import type { CreatedApiKey } from '@car-can-collector/trpc';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as Clipboard from 'expo-clipboard';
import { Button, cn, Dialog, FieldError, Input, TextField } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { toCollectorErrorMessage } from '@/api/collector-error';
import { useTRPC } from '@/api/collector-query';
import { PendingButton } from '@/components/PendingButton';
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

interface ApiKeyCreateFormProps {
  error: unknown;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (name: string) => void;
}

function ApiKeyCreateForm({ error, isPending, onCancel, onSubmit }: ApiKeyCreateFormProps) {
  const [name, setName] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const isNameInvalid = submitted && !name.trim();

  const submit = () => {
    setSubmitted(true);
    if (!name.trim()) return;
    onSubmit(name.trim());
  };

  return (
    <>
      <Dialog.Title className="text-base font-medium text-foreground">API 키 생성</Dialog.Title>
      <View className="mt-2 gap-4 py-[3px]">
        <TextField className="gap-1" isInvalid={isNameInvalid}>
          <View className="flex-row">
            <Text className={cn('text-sm font-medium', isNameInvalid ? 'text-danger' : 'text-foreground')}>이름</Text>
            <Text className="ms-0.5 text-sm font-medium text-danger">*</Text>
          </View>
          <Input
            className={cn(
              'android:border android:[elevation:0] h-10.5 min-h-0 py-2 text-base text-field-foreground',
              !isNameInvalid && 'android:border-field-border'
            )}
            maxLength={API_KEY_NAME_MAX_LENGTH}
            onChangeText={setName}
            placeholder="예: 차량 ESP32"
            value={name}
          />
          <FieldError className="px-1" classNames={{ text: 'text-xs font-normal' }}>
            어느 장치에서 쓰는 키인지 이름을 입력해 주세요.
          </FieldError>
        </TextField>
        {error ? (
          <Text className="text-sm font-normal text-[var(--danger)]">{toCollectorErrorMessage(error)}</Text>
        ) : null}
      </View>
      <View className="mt-5 flex-row items-center justify-end gap-2">
        <Button onPress={onCancel} variant="tertiary">
          취소
        </Button>
        <PendingButton isPending={isPending} onPress={submit} variant="primary">
          생성
        </PendingButton>
      </View>
    </>
  );
}

function ApiKeyReveal({ created, onDone }: { created: CreatedApiKey; onDone: () => void }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await Clipboard.setStringAsync(created.key);
    setCopied(true);
  };

  return (
    <>
      <Dialog.Title className="text-base font-medium text-foreground">{created.name} 키를 만들었습니다</Dialog.Title>
      <View className="mt-2 gap-3 py-[3px]">
        <Text className="text-sm font-medium text-[var(--warning)]">
          이 창을 닫으면 키를 다시 볼 수 없습니다. 지금 복사해서 장치 설정에 넣어 주세요.
        </Text>
        <View className="rounded-lg bg-[var(--surface-secondary)] p-3">
          <Text className="font-[monospace] text-sm text-[var(--muted)]" selectable>
            {created.key}
          </Text>
        </View>
      </View>
      <View className="mt-5 flex-row items-center justify-end gap-2">
        <Button onPress={() => void copy()} variant="secondary">
          {copied ? '복사됨' : '복사'}
        </Button>
        <Button onPress={onDone} variant="primary">
          완료
        </Button>
      </View>
    </>
  );
}
