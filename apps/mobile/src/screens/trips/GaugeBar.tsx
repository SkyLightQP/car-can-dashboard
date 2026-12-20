import type { ReplayFrame } from '@car-can-collector/domain/drive-replay';
import type { DriveReplayPoint } from '@car-can-collector/trpc';
import { cn } from 'heroui-native';
import { Text, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

type GaugeMetric = 'accelPct' | 'brakeBar' | 'speedKph';

interface GaugeBarProps {
  label: string;
  metric: GaugeMetric;
  point: DriveReplayPoint;
  liveFrame: SharedValue<ReplayFrame | null>;
  max: number;
  valueText: string;
  fillClass: string;
}

export function GaugeBar({ label, metric, point, liveFrame, max, valueText, fillClass }: GaugeBarProps) {
  const meterValue = Math.min(Math.max(point[metric], 0), max);
  const fillStyle = useAnimatedStyle(() => ({
    width: `${(Math.min(Math.max(liveFrame.get()?.point[metric] ?? 0, 0), max) / max) * 100}%`,
  }));

  return (
    <View className="flex-col gap-[5px]">
      <View className="flex-row justify-between">
        <Text className="text-xs font-normal text-[var(--muted)]">{label}</Text>
        <Text className="text-xs font-semibold text-foreground tabular-nums">{valueText}</Text>
      </View>
      <View
        accessibilityLabel={label}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max, now: meterValue, text: valueText }}
        className="h-2 overflow-hidden rounded-full bg-[var(--separator)]"
      >
        <Animated.View className={cn('h-full rounded-full', fillClass)} style={fillStyle} />
      </View>
    </View>
  );
}
