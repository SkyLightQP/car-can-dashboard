import { formatKstTime } from '@car-can-collector/domain/datetime';
import type { DriveReplayPoint } from '@car-can-collector/trpc';
import { useState } from 'react';
import { type LayoutRectangle, Text, View } from 'react-native';

interface ScrubTooltipProps {
  point: DriveReplayPoint;
  ratio: number;
  segmentFrame: LayoutRectangle;
}

export function ScrubTooltip({ point, ratio, segmentFrame }: ScrubTooltipProps) {
  const [tooltipWidth, setTooltipWidth] = useState<number | null>(null);
  const anchorX = segmentFrame.x + ratio * segmentFrame.width;

  return (
    <View
      className="pointer-events-none absolute bottom-full z-10 mb-2 flex-col items-center rounded-xl bg-[var(--overlay)] px-2.5 py-1.5 shadow-[var(--overlay-shadow)]"
      onLayout={({ nativeEvent }) => setTooltipWidth(nativeEvent.layout.width)}
      style={{ left: anchorX - ratio * (tooltipWidth ?? 0), opacity: tooltipWidth === null ? 0 : 1 }}
    >
      <View className="flex-row items-baseline">
        <Text className="text-[13px] leading-normal font-semibold text-foreground tabular-nums">
          {Math.round(point.speedKph)}
        </Text>
        <Text className="ml-0.5 text-[11px] leading-normal font-normal text-[var(--muted)]">km/h</Text>
      </View>
      <Text className="text-[11px] leading-normal font-normal text-[var(--muted)] tabular-nums">
        {formatKstTime(point.t)}
      </Text>
    </View>
  );
}
