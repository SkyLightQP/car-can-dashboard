import { chartText, xAxisLayout } from '@/components/charts/chart-theme';

const PLOT_MARGIN_TOP = 20;
const CATEGORY_GAP_RATIO = 0.1;
const MIN_BAR_HEIGHT = 2;
const BAR_RADIUS = 6;
const LABEL_OFFSET = 5;
const VALUE_TICK_COUNT = 5;

export interface PeakBar<Row> {
  row: Row;
  bandX: number;
  centerX: number;
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  isPeak: boolean;
  labelX: number;
  labelY: number;
}

export interface PeakBarLayout<Row> {
  bars: PeakBar<Row>[];
  bandWidth: number;
  plotTop: number;
  plotBottom: number;
  tickBaselineY: number;
}

export function layoutPeakBars<Row extends { value: number }>(
  rows: Row[],
  width: number,
  height: number,
  maxBarSize: number
): PeakBarLayout<Row> {
  const plotTop = PLOT_MARGIN_TOP;
  const plotBottom = height - xAxisLayout.height;
  const plotHeight = plotBottom - plotTop;
  const bandWidth = width / rows.length;
  const categoryGap = bandWidth * CATEGORY_GAP_RATIO;
  const fittedBarWidth = bandWidth - 2 * categoryGap;
  const roundedBarWidth = fittedBarWidth > 1 ? Math.round(fittedBarWidth) : fittedBarWidth;
  const barWidth = Math.min(roundedBarWidth, maxBarSize);
  const barOffset = categoryGap + (roundedBarWidth - barWidth) / 2;
  const peak = Math.max(0, ...rows.map((row) => row.value));
  const valueAxisMax = niceValueAxisMax(peak);

  const bars = rows.map((row, index) => {
    const bandX = index * bandWidth;
    const barHeight = Math.max((row.value / valueAxisMax) * plotHeight, MIN_BAR_HEIGHT);
    const x = bandX + barOffset;
    const y = plotBottom - barHeight;
    return {
      row,
      bandX,
      centerX: bandX + bandWidth / 2,
      x,
      y,
      width: barWidth,
      height: barHeight,
      radius: Math.min(BAR_RADIUS, barWidth / 2, barHeight / 2),
      isPeak: peak > 0 && row.value === peak,
      labelX: x + barWidth / 2,
      labelY: y - LABEL_OFFSET,
    };
  });

  return {
    bars,
    bandWidth,
    plotTop,
    plotBottom,
    tickBaselineY:
      plotBottom + xAxisLayout.tickSize + xAxisLayout.tickMargin + chartText.capHeightEm * chartText.fontSize,
  };
}

function niceValueAxisMax(maxValue: number): number {
  const intervals = VALUE_TICK_COUNT - 1;
  if (maxValue <= 0) return intervals;

  const roughStep = maxValue / intervals;
  const digitCount = Math.floor(Math.log10(roughStep)) + 1;
  const stepUnit = (digitCount === 1 ? 0.1 : 0.05) * 10 ** digitCount;
  let stepUnits = Math.ceil(exactRatio(roughStep, stepUnit));
  while (Math.ceil(exactRatio(maxValue, stepUnits * stepUnit)) > intervals) {
    stepUnits += 1;
  }
  return intervals * stepUnits * stepUnit;
}

function exactRatio(dividend: number, divisor: number): number {
  return Number((dividend / divisor).toPrecision(12));
}
