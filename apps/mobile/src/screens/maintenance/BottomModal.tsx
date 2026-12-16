import { Dialog } from 'heroui-native';
import { type ReactNode, useState } from 'react';
import { KeyboardAvoidingView, View } from 'react-native';

export function BottomModalContent({ children }: { children: ReactNode }) {
  const [availableHeight, setAvailableHeight] = useState<number>();

  return (
    <Dialog.Portal className="px-4 pt-[calc(16px+env(safe-area-inset-top))] pb-[calc(16px+env(safe-area-inset-bottom))]">
      <Dialog.Overlay />
      <KeyboardAvoidingView behavior="padding" className="flex-1" pointerEvents="box-none">
        <View
          className="flex-1 justify-end"
          onLayout={(event) => setAvailableHeight(event.nativeEvent.layout.height)}
          pointerEvents="box-none"
        >
          <Dialog.Content className="rounded-3xl p-6" isSwipeable={false} style={{ maxHeight: availableHeight }}>
            {children}
          </Dialog.Content>
        </View>
      </KeyboardAvoidingView>
    </Dialog.Portal>
  );
}
