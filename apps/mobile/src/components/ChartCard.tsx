import { Card } from 'heroui-native';
import type { ReactNode } from 'react';
import { Text } from 'react-native';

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
    <Card className="gap-3 rounded-2xl p-4">
      <CardHeading
        aside={
          <Text className="shrink-0 text-lg font-semibold text-foreground tabular-nums">
            {value}
            {unit ? <Text className="text-[12px] font-normal text-[var(--muted)]"> {unit}</Text> : null}
          </Text>
        }
        caption={caption}
        title={title}
      />
      {children}
    </Card>
  );
}
