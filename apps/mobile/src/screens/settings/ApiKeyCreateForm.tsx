import { API_KEY_NAME_MAX_LENGTH } from '@car-can-collector/domain/api-key';
import { Button, cn, Dialog, FieldError, Input, TextField } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { toCollectorErrorMessage } from '@/api/collector-error';
import { PendingButton } from '@/components/PendingButton';

interface ApiKeyCreateFormProps {
  error: unknown;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (name: string) => void;
}

export function ApiKeyCreateForm({ error, isPending, onCancel, onSubmit }: ApiKeyCreateFormProps) {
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
