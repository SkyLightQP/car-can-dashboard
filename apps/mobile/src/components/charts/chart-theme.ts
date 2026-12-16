export const chartText = {
  fontFamily: 'WantedSans-Regular',
  fontSize: 11,
  capHeightEm: 0.71,
} as const;

export const xAxisLayout = {
  height: 30,
  tickSize: 6,
  tickMargin: 8,
} as const;

const TOOLTIP_OFFSET = 10;

export function tooltipStart(anchor: number, extent: number, boundsStart: number, boundsEnd: number): number {
  const afterAnchor = anchor + TOOLTIP_OFFSET;
  if (afterAnchor + extent > boundsEnd) return Math.max(anchor - TOOLTIP_OFFSET - extent, boundsStart);
  return Math.max(afterAnchor, boundsStart);
}
