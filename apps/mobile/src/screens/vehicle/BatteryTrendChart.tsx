import type { BatteryHistoryPoint } from '@car-can-collector/domain/types/dashboard';
import { useState } from 'react';
import { type LayoutChangeEvent, View } from 'react-native';

import { BatteryTrendPlot } from '@/screens/vehicle/BatteryTrendPlot';

interface Size {
  width: number;
  height: number;
}

export function BatteryTrendChart({ data }: { data: BatteryHistoryPoint[] }) {
  const [chartSize, setChartSize] = useState<Size | null>(null);

  const measureChart = ({ nativeEvent }: LayoutChangeEvent) => {
    setChartSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height });
  };

  return (
    <View
      accessibilityLabel="최근 7일 배터리 전압 추이 차트"
      accessible
      className="h-[150px]"
      onLayout={measureChart}
      role="img"
    >
      {chartSize ? <BatteryTrendPlot data={data} height={chartSize.height} width={chartSize.width} /> : null}
    </View>
  );
}
