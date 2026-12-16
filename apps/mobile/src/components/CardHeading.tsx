import { cn } from 'heroui-native';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

interface CardHeadingProps {
  title: ReactNode;
  caption?: string;
  aside?: ReactNode;
  className?: string;
}

export function CardHeading({ title, caption, aside, className }: CardHeadingProps) {
  return (
    <View className={cn('flex-row items-start justify-between gap-3', className)}>
      <View className="min-w-0 shrink flex-col">
        <Text accessibilityRole="header" className="text-[15px] leading-normal font-semibold text-foreground">
          {title}
        </Text>
        {caption ? <Text className="text-xs font-normal text-[var(--muted)] tabular-nums">{caption}</Text> : null}
      </View>
      {aside}
    </View>
  );
}
