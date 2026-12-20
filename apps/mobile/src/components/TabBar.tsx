import { BlurView, type BlurViewProps } from 'expo-blur';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useUniwind, withUniwind } from 'uniwind';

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
