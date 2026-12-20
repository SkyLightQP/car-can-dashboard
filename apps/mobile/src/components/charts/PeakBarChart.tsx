import { useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';

import type { PeakBarRow } from '@/components/charts/peak-bar-row';
import { PeakBarPlot } from '@/components/charts/PeakBarPlot';

interface PeakBarChartProps {
  rows: PeakBarRow[];
  label: string;
  className: string;
  maxBarSize?: number;
}

interface Size {
  width: number;
  height: number;
}

export function PeakBarChart({ rows, label, className, maxBarSize = 40 }: PeakBarChartProps) {
  const [chartSize, setChartSize] = useState<Size | null>(null);

  const measureChart = ({ nativeEvent }: LayoutChangeEvent) => {
    setChartSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height });
  };

  return (
    <View accessibilityLabel={label} accessible className={className} onLayout={measureChart} role="img">
      {chartSize && rows.length > 0 ? (
        <PeakBarPlot height={chartSize.height} maxBarSize={maxBarSize} rows={rows} width={chartSize.width} />
      ) : null}
    </View>
  );
}
