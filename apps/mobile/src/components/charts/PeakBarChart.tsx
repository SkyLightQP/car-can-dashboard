import { useState } from 'react';
import { type GestureResponderEvent, type LayoutChangeEvent, Pressable, Text, View } from 'react-native';
import Svg, { Rect, Text as SvgText } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

import { chartText } from '@/components/charts/chart-theme';
import { layoutPeakBars } from '@/components/charts/peak-bar-layout';

export interface PeakBarRow {
  label: string;
  value: number;
  valueText: string;
  tooltipText: string;
}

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

interface ActiveBar {
  index: number;
  pointerY: number;
}

const CURSOR_RADIUS = 8;
const CURSOR_OPACITY = 0.04;
const TOOLTIP_OFFSET = 10;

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

interface PeakBarPlotProps {
  rows: PeakBarRow[];
  width: number;
  height: number;
  maxBarSize: number;
}

function PeakBarPlot({ rows, width, height, maxBarSize }: PeakBarPlotProps) {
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
        <PeakBarTooltip
          anchorX={activeGeometry.centerX}
          chartWidth={width}
          key={activeBar.index}
          plotBottom={plotBottom}
          plotTop={plotTop}
          pointerY={activeBar.pointerY}
          row={activeGeometry.row}
        />
      ) : null}
    </Pressable>
  );
}

interface PeakBarTooltipProps {
  row: PeakBarRow;
  anchorX: number;
  pointerY: number;
  chartWidth: number;
  plotTop: number;
  plotBottom: number;
}

function PeakBarTooltip({ row, anchorX, pointerY, chartWidth, plotTop, plotBottom }: PeakBarTooltipProps) {
  const [tooltipSize, setTooltipSize] = useState<Size | null>(null);

  const measureTooltip = ({ nativeEvent }: LayoutChangeEvent) => {
    setTooltipSize({ width: nativeEvent.layout.width, height: nativeEvent.layout.height });
  };

  const translateX = tooltipSize ? tooltipStart(anchorX, tooltipSize.width, 0, chartWidth) : 0;
  const translateY = tooltipSize ? tooltipStart(pointerY, tooltipSize.height, plotTop, plotBottom) : 0;

  return (
    <View
      className="pointer-events-none absolute top-0 left-0 flex-col rounded-xl bg-[var(--overlay)] px-3 py-2 shadow-[var(--overlay-shadow)]"
      onLayout={measureTooltip}
      style={{ opacity: tooltipSize ? 1 : 0, transform: [{ translateX }, { translateY }] }}
    >
      <Text className="text-[11px] leading-normal font-normal text-[var(--muted)]">{row.label}</Text>
      <Text className="text-[13px] leading-normal font-semibold text-foreground tabular-nums">{row.tooltipText}</Text>
    </View>
  );
}

function tooltipStart(anchor: number, extent: number, boundsStart: number, boundsEnd: number): number {
  const afterAnchor = anchor + TOOLTIP_OFFSET;
  if (afterAnchor + extent > boundsEnd) return Math.max(anchor - TOOLTIP_OFFSET - extent, boundsStart);
  return Math.max(afterAnchor, boundsStart);
}
