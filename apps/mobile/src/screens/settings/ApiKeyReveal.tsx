import type { CreatedApiKey } from '@car-can-collector/trpc';
import * as Clipboard from 'expo-clipboard';
import { Button, Dialog } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from 'react-native';

export function ApiKeyReveal({ created, onDone }: { created: CreatedApiKey; onDone: () => void }) {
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
