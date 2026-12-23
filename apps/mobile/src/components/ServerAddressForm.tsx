import { parseServerAddress, type ServerAddress } from '@car-can-collector/domain/server-address';
import { Button } from 'heroui-native';
import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { PendingButton } from '@/components/PendingButton';
import { RequiredTextField } from '@/components/RequiredTextField';

interface ServerAddressFormProps {
  initialAddress?: ServerAddress;
  notice?: string;
  submitLabel: string;
  connectServer: (address: ServerAddress, signal: AbortSignal) => Promise<boolean>;
  onConnected?: () => void;
  onCancel?: () => void;
}

export function ServerAddressForm({
  initialAddress,
  notice,
  submitLabel,
  connectServer,
  onConnected,
  onCancel,
}: ServerAddressFormProps) {
  const [typedAddress, setTypedAddress] = useState<string>(initialAddress ?? '');
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const attempt = useRef<AbortController | null>(null);

  useEffect(() => () => attempt.current?.abort(), []);

  const changeAddress = (value: string) => {
    setTypedAddress(value);
    setError(null);
  };

  const submit = async () => {
    if (isPending) return;
    const parsed = parseServerAddress(typedAddress, { allowsHttp: __DEV__ });
    if (!parsed.ok) {
      setError(parsed.message);
      return;
    }

    const connection = new AbortController();
    attempt.current?.abort();
    attempt.current = connection;
    setError(null);
    setIsPending(true);
    const isConnected = await connectServer(parsed.address, connection.signal);
    if (connection.signal.aborted) return;
    setIsPending(false);
    if (!isConnected) {
      setError('수집 서버에 연결할 수 없습니다. 주소를 확인해 주세요.');
      return;
    }
    onConnected?.();
  };

  return (
    <View>
      <View className="gap-4">
        <RequiredTextField
          autoCapitalize="none"
          autoComplete="url"
          autoCorrect={false}
          error={error}
          inputMode="url"
          isDisabled={isPending}
          keyboardType="url"
          label="서버 주소"
          onChangeText={changeAddress}
          onSubmitEditing={() => void submit()}
          placeholder="예: https://collector.example.com"
          returnKeyType="go"
          submitBehavior="submit"
          textContentType="URL"
          value={typedAddress}
        />
        {notice ? <Text className="text-sm font-normal text-[var(--muted)]">{notice}</Text> : null}
      </View>
      <View className="mt-6 flex-row items-center justify-end gap-2">
        {onCancel ? (
          <Button onPress={onCancel} variant="tertiary">
            취소
          </Button>
        ) : null}
        <PendingButton
          className={onCancel ? undefined : 'flex-1'}
          isPending={isPending}
          onPress={() => void submit()}
          variant="primary"
        >
          {submitLabel}
        </PendingButton>
      </View>
    </View>
  );
}
