import type { BatteryHistoryPoint } from '@car-can-collector/domain/types/dashboard';
import { BATTERY_CHECK_VOLTAGE } from '@car-can-collector/domain/vehicle-readings';

import { chartText, xAxisLayout } from '@/components/charts/chart-theme';

const PLOT_MARGIN_TOP = 12;
const PLOT_MARGIN_X = 8;
const X_AXIS_PADDING = 16;
const DOMAIN_PADDING_VOLTAGE = 0.3;
const REFERENCE_LABEL_OFFSET = 5;
const TOOLTIP_OFFSET = 10;

export interface BatteryTrendPoint {
  label: string;
  voltage: number | null;
  x: number;
  y: number | null;
}

interface PlottedPoint {
  x: number;
  y: number;
}

export interface BatteryTrendLayout {
  points: BatteryTrendPoint[];
  linePath: string;
  referenceLine: { y: number; labelX: number; labelBaselineY: number } | null;
  plotLeft: number;
  plotRight: number;
  plotTop: number;
  plotBottom: number;
  tickBaselineY: number;
}

export function layoutBatteryTrend(history: BatteryHistoryPoint[], width: number, height: number): BatteryTrendLayout {
  const plotLeft = PLOT_MARGIN_X;
  const plotTop = PLOT_MARGIN_TOP;
  const plotRight = plotLeft + (width - PLOT_MARGIN_X * 2);
  const plotBottom = plotTop + (height - PLOT_MARGIN_TOP - xAxisLayout.height);
  const xPositions = categoryPositions(history.length, plotLeft + X_AXIS_PADDING, plotRight - X_AXIS_PADDING);
  const yOfVoltage = voltageScaleOf(history, plotBottom, plotTop);

  const points = history.map((point, index) => ({
    label: point.label,
    voltage: point.voltage,
    x: xPositions[index],
    y: point.voltage === null || yOfVoltage === null ? null : yOfVoltage(point.voltage),
  }));
  const referenceY = yOfVoltage === null ? null : yOfVoltage(BATTERY_CHECK_VOLTAGE);

  return {
    points,
    linePath: points.length > 1 ? connectedRuns(points).map(monotoneCurvePath).join('') : '',
    referenceLine:
      referenceY === null
        ? null
        : {
            y: referenceY,
            labelX: plotRight - REFERENCE_LABEL_OFFSET,
            labelBaselineY: referenceY + REFERENCE_LABEL_OFFSET + chartText.capHeightEm * chartText.fontSize,
          },
    plotLeft,
    plotRight,
    plotTop,
    plotBottom,
    tickBaselineY:
      plotBottom + xAxisLayout.tickSize + xAxisLayout.tickMargin + chartText.capHeightEm * chartText.fontSize,
  };
}

export function pointIndexAt(layout: BatteryTrendLayout, x: number, y: number): number | null {
  const { points, plotLeft, plotRight, plotTop, plotBottom } = layout;
  if (points.length === 0) return null;
  if (x < plotLeft || x > plotRight || y < plotTop || y > plotBottom) return null;

  return points.findIndex((point, index) => index === points.length - 1 || x <= (point.x + points[index + 1].x) / 2);
}

export function tooltipStart(anchor: number, extent: number, boundsStart: number, boundsEnd: number): number {
  const afterAnchor = anchor + TOOLTIP_OFFSET;
  if (afterAnchor + extent > boundsEnd) return Math.max(anchor - TOOLTIP_OFFSET - extent, boundsStart);
  return Math.max(afterAnchor, boundsStart);
}

function categoryPositions(count: number, rangeStart: number, rangeEnd: number): number[] {
  const step = (rangeEnd - rangeStart) / Math.max(1, count - 1);
  const start = rangeStart + (rangeEnd - rangeStart - step * (count - 1)) * 0.5;
  return Array.from({ length: count }, (_, index) => start + step * index);
}

function voltageScaleOf(
  history: BatteryHistoryPoint[],
  rangeBottom: number,
  rangeTop: number
): ((voltage: number) => number) | null {
  const voltages = history.flatMap((point) => (point.voltage === null ? [] : [point.voltage]));
  if (voltages.length === 0) return null;

  const domainMin = Math.min(...voltages, BATTERY_CHECK_VOLTAGE) - DOMAIN_PADDING_VOLTAGE;
  const domainMax = Math.max(...voltages, BATTERY_CHECK_VOLTAGE) + DOMAIN_PADDING_VOLTAGE;
  return (voltage) => {
    const share = (voltage - domainMin) / (domainMax - domainMin);
    return rangeBottom * (1 - share) + rangeTop * share;
  };
}

function connectedRuns(points: BatteryTrendPoint[]): PlottedPoint[][] {
  const runs: PlottedPoint[][] = [];
  points.forEach(({ x, y }, index) => {
    if (y === null) return;
    const continuesRun = index > 0 && points[index - 1].y !== null;
    if (continuesRun) runs[runs.length - 1].push({ x, y });
    else runs.push([{ x, y }]);
  });
  return runs;
}

function monotoneCurvePath(run: PlottedPoint[]): string {
  const [first, ...rest] = run;
  const moveTo = `M${first.x},${first.y}`;
  if (rest.length === 0) return `${moveTo}Z`;
  if (rest.length === 1) return `${moveTo}L${rest[0].x},${rest[0].y}`;

  const tangents = monotoneTangents(run);
  const curves = rest.map((end, index) => {
    const start = run[index];
    const thirdOfStep = (end.x - start.x) / 3;
    return `C${start.x + thirdOfStep},${start.y + thirdOfStep * tangents[index]},${end.x - thirdOfStep},${end.y - thirdOfStep * tangents[index + 1]},${end.x},${end.y}`;
  });
  return `${moveTo}${curves.join('')}`;
}

function monotoneTangents(run: PlottedPoint[]): number[] {
  const interior = run.slice(1, -1).map((current, index) => {
    const previous = run[index];
    const next = run[index + 2];
    const previousStep = current.x - previous.x;
    const nextStep = next.x - current.x;
    const previousSlope = (current.y - previous.y) / previousStep;
    const nextSlope = (next.y - current.y) / nextStep;
    const blendedSlope = (previousSlope * nextStep + nextSlope * previousStep) / (previousStep + nextStep);
    const direction = (previousSlope < 0 ? -1 : 1) + (nextSlope < 0 ? -1 : 1);
    return direction * Math.min(Math.abs(previousSlope), Math.abs(nextSlope), 0.5 * Math.abs(blendedSlope)) || 0;
  });
  const endTangent = (start: PlottedPoint, end: PlottedPoint, neighborTangent: number) =>
    ((3 * (end.y - start.y)) / (end.x - start.x) - neighborTangent) / 2;

  return [
    endTangent(run[0], run[1], interior[0]),
    ...interior,
    endTangent(run[run.length - 2], run[run.length - 1], interior[interior.length - 1]),
  ];
}
