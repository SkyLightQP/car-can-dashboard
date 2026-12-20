import { useState } from 'react';
import { type GestureResponderEvent, Pressable, Text } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

import { chartText } from '@/components/charts/chart-theme';
import { ChartTooltip } from '@/components/charts/ChartTooltip';
import { layoutPeakBars } from '@/components/charts/peak-bar-layout';
import type { PeakBarRow } from '@/components/charts/peak-bar-row';

interface ActiveBar {
  index: number;
  pointerY: number;
}

const CURSOR_RADIUS = 8;

const CURSOR_OPACITY = 0.04;

interface PeakBarPlotProps {
  rows: PeakBarRow[];
  width: number;
  height: number;
  maxBarSize: number;
}

export function PeakBarPlot({ rows, width, height, maxBarSize }: PeakBarPlotProps) {
  const [activeBar, setActiveBar] = useState<ActiveBar | null>(null);
  const [accent, chartBar, muted, foreground] = useCSSVariable([
    '--accent',
    '--chart-bar',
    '--muted',
    '--foreground',
  ]).map(String);
  const { bars, bandWidth, plotTop, plotBottom, tickBaselineY } = layoutPeakBars(rows, width, height, maxBarSize);
  const activeGeometry = activeBar ? bars[activeBar.index] : null;

  const selectBar = ({ nativeEvent: { locationX, locationY } }: GestureResponderEvent) => {
    if (locationY < plotTop || locationY > plotBottom) {
      setActiveBar(null);
      return;
    }
    const index = Math.min(Math.floor(locationX / bandWidth), bars.length - 1);
    setActiveBar((current) => (current?.index === index ? null : { index, pointerY: locationY }));
  };

  return (
    <Pressable className="flex-1" onPress={selectBar}>
      <Svg height={height} width={width}>
        {activeGeometry ? (
          <Rect
            fill={foreground}
            fillOpacity={CURSOR_OPACITY}
            height={plotBottom - plotTop - 1}
            rx={CURSOR_RADIUS}
            ry={CURSOR_RADIUS}
            width={bandWidth}
            x={activeGeometry.bandX}
            y={plotTop + 0.5}
          />
        ) : null}
        {bars.map((bar, index) => (
          <Rect
            fill={bar.isPeak ? accent : chartBar}
            height={bar.height}
            key={index}
            rx={bar.radius}
            ry={bar.radius}
            width={bar.width}
            x={bar.x}
            y={bar.y}
          />
        ))}
        {bars.map((bar, index) =>
          bar.row.valueText ? (
            <SvgText
              fill={muted}
              fontFamily={chartText.fontFamily}
              fontSize={chartText.fontSize}
              key={index}
              textAnchor="middle"
              x={bar.labelX}
              y={bar.labelY}
            >
              {bar.row.valueText}
            </SvgText>
          ) : null
        )}
        {bars.map((bar, index) => (
          <SvgText
            fill={muted}
            fontFamily={chartText.fontFamily}
            fontSize={chartText.fontSize}
            key={index}
            textAnchor="middle"
            x={bar.centerX}
            y={tickBaselineY}
          >
            {bar.row.label}
          </SvgText>
        ))}
      </Svg>
      {activeBar && activeGeometry ? (
        <ChartTooltip
          anchorX={activeGeometry.centerX}
          anchorY={activeBar.pointerY}
          bounds={{ left: 0, right: width, top: plotTop, bottom: plotBottom }}
          key={activeBar.index}
        >
          <Text className="text-[11px] leading-normal font-normal text-[var(--muted)]">{activeGeometry.row.label}</Text>
          <Text className="text-[13px] leading-normal font-semibold text-foreground tabular-nums">
            {activeGeometry.row.tooltipText}
          </Text>
        </ChartTooltip>
      ) : null}
    </Pressable>
  );
}
