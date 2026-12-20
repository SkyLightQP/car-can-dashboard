import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

export function StatusRow({ term, children }: { term: string; children: ReactNode }) {
  return (
    <View className="flex-row items-center justify-between gap-3 border-t border-[var(--separator)] py-2.5">
      <Text className="shrink-0 text-sm leading-normal font-normal text-[var(--muted)]">{term}</Text>
      {children}
    </View>
  );
}
