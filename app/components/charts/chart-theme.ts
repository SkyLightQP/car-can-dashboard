export const axisProps = {
  axisLine: false,
  tick: { fill: 'var(--muted)', fontSize: 11 },
  tickLine: false,
  tickMargin: 8,
} as const;

export const gridProps = {
  stroke: 'var(--chart-grid)',
  strokeDasharray: '2 6',
  vertical: false,
} as const;

export const tooltipContentStyle = {
  background: 'var(--overlay)',
  border: 'none',
  borderRadius: 12,
  boxShadow: 'var(--overlay-shadow)',
  color: 'var(--foreground)',
  fontSize: 12,
  padding: '8px 12px',
} as const;

export const tooltipLabelStyle = {
  color: 'var(--muted)',
  fontSize: 11,
  marginBottom: 2,
} as const;

export const tooltipItemStyle = {
  color: 'var(--foreground)',
  fontSize: 13,
  fontWeight: 600,
  padding: 0,
} as const;

export function barFill(isPeak: boolean) {
  return isPeak ? 'var(--accent)' : 'var(--chart-bar)';
}
