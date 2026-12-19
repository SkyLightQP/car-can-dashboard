import { BlurView, type BlurViewProps } from 'expo-blur';
import type { TabTriggerSlotProps } from 'expo-router/ui';
import { cn } from 'heroui-native';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useUniwind, withUniwind } from 'uniwind';

import type { NavItem } from '@/components/nav-items';

const UniwindBlurView = withUniwind(BlurView);

const BLUR_RADIUS = 24;

interface TabBarProps {
  blurTarget: BlurViewProps['blurTarget'];
  children: ReactNode;
}

export function TabBar({ blurTarget, children }: TabBarProps) {
  const { theme } = useUniwind();

  return (
    <View className="absolute right-[calc(16px+env(safe-area-inset-right))] bottom-[calc(24px+env(safe-area-inset-bottom))] left-[calc(16px+env(safe-area-inset-left))] z-30 h-16">
      <UniwindBlurView
        blurMethod="dimezisBlurViewSdk31Plus"
        blurReductionFactor={1}
        blurTarget={blurTarget}
        className="absolute inset-0 rounded-full"
        intensity={BLUR_RADIUS}
        tint={theme === 'dark' ? 'dark' : 'light'}
      />
      <View
        accessibilityLabel="주요 메뉴"
        accessibilityRole="tablist"
        className="flex-1 flex-row gap-0.5 rounded-full border border-[var(--tab-bar-border)] bg-[var(--tab-bar-surface)] p-1 shadow-[var(--tab-bar-shadow)]"
      >
        {children}
      </View>
    </View>
  );
}

interface TabButtonProps extends TabTriggerSlotProps {
  item: NavItem;
  isAlerted: boolean;
}

export function TabButton({ item, isAlerted, isFocused, onPress, onLongPress }: TabButtonProps) {
  const { Icon } = item;

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      className={cn(
        'relative flex-1 items-center justify-center gap-px rounded-full',
        isFocused && 'bg-[var(--accent-soft)]'
      )}
      onLongPress={onLongPress}
      onPress={onPress}
    >
      <Icon
        className="size-[22px]"
        colorClassName={isFocused ? 'accent-[var(--accent)]' : 'accent-[var(--default-foreground)]'}
      />
      <Text
        className={cn(
          'text-[11px] leading-normal font-semibold',
          isFocused ? 'text-[var(--accent)]' : 'text-[var(--default-foreground)]'
        )}
      >
        {item.tabLabel}
      </Text>
      {isAlerted ? (
        <View
          accessibilityLabel="점검 필요"
          className="absolute top-[7px] left-1/2 ml-[5px] size-2 rounded-full bg-[var(--danger)]"
        />
      ) : null}
    </Pressable>
  );
}
