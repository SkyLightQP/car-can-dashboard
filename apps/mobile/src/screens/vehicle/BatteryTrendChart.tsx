import type { BatteryHistoryPoint } from '@car-can-collector/domain/types/dashboard';
import { BATTERY_CHECK_VOLTAGE } from '@car-can-collector/domain/vehicle-readings';
import { useState } from 'react';
import { type GestureResponderEvent, type LayoutChangeEvent, Pressable, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

import { chartText } from '@/components/charts/chart-theme';
import {
  type BatteryTrendLayout,
  type BatteryTrendPoint,
  layoutBatteryTrend,
  pointIndexAt,
  tooltipStart,
} from '@/screens/vehicle/battery-trend-layout';

interface Size {
  width: number;
  height: number;
}

interface ActivePoint {
  index: number;
  pointerY: number;
}

const DOT_RADIUS = 3;
const ACTIVE_DOT_RADIUS = 5;
const DASH = '4 4';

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

interface BatteryTrendPlotProps {
  data: BatteryHistoryPoint[];
  width: number;
  height: number;
}

function BatteryTrendPlot({ data, width, height }: BatteryTrendPlotProps) {
  const [activePoint, setActivePoint] = useState<ActivePoint | null>(null);
  const [accent, danger, muted, chartGrid] = useCSSVariable(['--accent', '--danger', '--muted', '--chart-grid']).map(
    String
  );
  const layout = layoutBatteryTrend(data, width, height);
  const active = activePoint ? layout.points[activePoint.index] : null;

  const selectPoint = ({ nativeEvent: { locationX, locationY } }: GestureResponderEvent) => {
    const index = pointIndexAt(layout, locationX, locationY);
    if (index === null) {
      setActivePoint(null);
      return;
    }
    setActivePoint((current) => (current?.index === index ? null : { index, pointerY: locationY }));
  };

  return (
    <Pressable className="flex-1" onPress={selectPoint}>
      <Svg height={height} width={width}>
        {layout.referenceLine ? (
          <Line
            stroke={danger}
            strokeDasharray={DASH}
            strokeOpacity={0.6}
            strokeWidth={1}
            x1={layout.plotLeft}
            x2={layout.plotRight}
            y1={layout.referenceLine.y}
            y2={layout.referenceLine.y}
          />
        ) : null}
        {layout.linePath ? (
          <Path d={layout.linePath} fill="none" stroke={accent} strokeLinecap="round" strokeWidth={3} />
        ) : null}
        {layout.points.map((point, index) =>
          point.y === null ? null : <Circle cx={point.x} cy={point.y} fill={accent} key={index} r={DOT_RADIUS} />
        )}
        {active ? (
          <Line
            stroke={chartGrid}
            strokeDasharray={DASH}
            strokeWidth={1}
            x1={active.x}
            x2={active.x}
            y1={layout.plotTop}
            y2={layout.plotBottom}
          />
        ) : null}
        {active && active.y !== null ? (
          <Circle cx={active.x} cy={active.y} fill={accent} r={ACTIVE_DOT_RADIUS} />
        ) : null}
        {layout.points.map((point, index) => (
          <SvgText
            fill={muted}
            fontFamily={chartText.fontFamily}
            fontSize={chartText.fontSize}
            key={index}
            textAnchor="middle"
            x={point.x}
            y={layout.tickBaselineY}
          >
            {point.label}
          </SvgText>
        ))}
        {layout.referenceLine ? (
          <SvgText
            fill={danger}
            fontFamily={chartText.fontFamily}
            fontSize={chartText.fontSize}
            textAnchor="end"
            x={layout.referenceLine.labelX}
            y={layout.referenceLine.labelBaselineY}
          >
            {`${BATTERY_CHECK_VOLTAGE}V`}
          </SvgText>
        ) : null}
      </Svg>
      {activePoint && active && active.voltage !== null ? (
        <BatteryTrendTooltip key={activePoint.index} layout={layout} point={active} pointerY={activePoint.pointerY} />
      ) : null}
    </Pressable>
  );
}

interface BatteryTrendTooltipProps {
  point: BatteryTrendPoint;
  pointerY: number;
  layout: BatteryTrendLayout;
}

function BatteryTrendTooltip({ point, pointerY, layout }: BatteryTrendTooltipProps) {
  const [tooltipSize, setTooltipSize] = useState<Size | null>(null);

  const measureTooltip = ({ nativeEvent }: LayoutChangeEvent) => {
    setTooltipSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height });
  };

  const translateX = tooltipSize ? tooltipStart(point.x, tooltipSize.width, layout.plotLeft, layout.plotRight) : 0;
  const translateY = tooltipSize ? tooltipStart(pointerY, tooltipSize.height, layout.plotTop, layout.plotBottom) : 0;

  return (
    <View
      className="pointer-events-none absolute top-0 left-0 flex-col rounded-xl bg-[var(--overlay)] px-3 py-2 shadow-[var(--overlay-shadow)]"
      onLayout={measureTooltip}
      style={{ opacity: tooltipSize ? 1 : 0, transform: [{ translateX }, { translateY }] }}
    >
      <Text className="mb-0.5 text-[11px] leading-normal font-normal text-[var(--muted)]">{point.label}</Text>
      <Text className="text-[13px] leading-normal font-semibold text-foreground">{`전압 : ${point.voltage} V`}</Text>
    </View>
  );
}
