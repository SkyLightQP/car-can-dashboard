import { Card } from '@heroui/react';
import type { ReactNode } from 'react';

import { CardHeading } from '@/components/CardHeading';

interface ChartCardProps {
  title: string;
  caption?: string;
  value: string;
  unit?: string;
  children: ReactNode;
}

export function ChartCard({ title, caption, value, unit, children }: ChartCardProps) {
  return (
    <Card className="gap-3 p-4 sm:gap-4 sm:p-5">
      <CardHeading
        aside={
          <span className="shrink-0 text-lg font-semibold whitespace-nowrap tabular-nums sm:text-[22px]">
            {value}
            {unit ? <span className="text-xs font-normal text-[var(--muted)] sm:text-sm"> {unit}</span> : null}
          </span>
        }
        caption={caption}
        title={title}
      />
      {children}
    </Card>
  );
}
