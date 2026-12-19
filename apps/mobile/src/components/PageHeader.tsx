import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

interface PageHeaderProps {
  eyebrow?: string;
  actions?: ReactNode;
}

export function PageHeader({ eyebrow, actions }: PageHeaderProps) {
  if (!eyebrow && !actions) return null;

  return (
    <View className="flex-row flex-wrap items-end justify-between gap-3 px-1">
      <View className="min-w-0 shrink flex-col">
        {eyebrow ? (
          <Text className="text-xs font-normal tracking-[0.96px] text-[var(--muted)] tabular-nums">{eyebrow}</Text>
        ) : null}
      </View>
      {actions ? <View className="w-full flex-row flex-wrap items-center gap-2">{actions}</View> : null}
    </View>
  );
}
