import { Card } from '@heroui/react';
import type { ReactNode } from 'react';

import { cn } from '@/libs/utils';

interface StatCardProps {
  label: string;
  value: string;
  unit?: string;
  changePct?: number | null;
  note?: ReactNode;
}

export function StatCard({ label, value, unit, changePct, note }: StatCardProps) {
  const hasChange = typeof changePct === 'number';
  const isUp = hasChange && changePct >= 0;

  return (
    <Card className="gap-0.5 p-4 sm:p-5">
      <span className="text-xs text-[var(--muted)] sm:text-[13px]">{label}</span>
      <span className="text-[22px] font-semibold tracking-[-0.02em] whitespace-nowrap tabular-nums sm:text-[28px]">
        {value}
        {unit ? (
          <span className="text-xs font-normal tracking-normal text-[var(--muted)] sm:text-[13px]"> {unit}</span>
        ) : null}
      </span>
      {hasChange || note ? (
        <span className="text-xs text-[var(--muted)] tabular-nums">
          {hasChange ? (
            <span className={cn('font-semibold', isUp ? 'text-[var(--success)]' : 'text-[var(--danger)]')}>
              {`${isUp ? '▲' : '▼'} ${Math.abs(Math.round(changePct))}%`}
            </span>
          ) : null}
          {hasChange && note ? ' ' : null}
          {note}
        </span>
      ) : null}
    </Card>
  );
}
