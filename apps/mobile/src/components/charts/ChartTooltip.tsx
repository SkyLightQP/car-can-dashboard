import { type ReactNode, useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';

import { tooltipStart } from '@/components/charts/chart-theme';

interface ChartTooltipBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface ChartTooltipProps {
  anchorX: number;
  anchorY: number;
  bounds: ChartTooltipBounds;
  children: ReactNode;
}

interface TooltipSize {
  width: number;
  height: number;
}

export function ChartTooltip({ anchorX, anchorY, bounds, children }: ChartTooltipProps) {
  const [tooltipSize, setTooltipSize] = useState<TooltipSize | null>(null);

  const measureTooltip = ({ nativeEvent }: LayoutChangeEvent) => {
    setTooltipSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height });
  };

  const translateX = tooltipSize ? tooltipStart(anchorX, tooltipSize.width, bounds.left, bounds.right) : 0;
  const translateY = tooltipSize ? tooltipStart(anchorY, tooltipSize.height, bounds.top, bounds.bottom) : 0;

  return (
    <View
      className="pointer-events-none absolute top-0 left-0 flex-col rounded-xl bg-[var(--overlay)] px-3 py-2 shadow-[var(--overlay-shadow)]"
      onLayout={measureTooltip}
      style={{ opacity: tooltipSize ? 1 : 0, transform: [{ translateX }, { translateY }] }}
    >
      {children}
    </View>
  );
}
