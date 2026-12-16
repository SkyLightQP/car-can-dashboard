import { Card, cn } from 'heroui-native';
import { Text } from 'react-native';

interface StatCardProps {
  label: string;
  value: string;
  unit?: string;
  changePct?: number | null;
  className?: string;
}

export function StatCard({ label, value, unit, changePct, className }: StatCardProps) {
  const hasChange = typeof changePct === 'number';
  const isUp = hasChange && changePct >= 0;

  return (
    <Card className={cn('gap-0.5 rounded-2xl p-4', className)}>
      <Text className="text-xs font-normal text-[var(--muted)]">{label}</Text>
      <Text className="text-[22px] leading-normal font-semibold tracking-[-0.44px] text-foreground tabular-nums">
        {value}
        {unit ? <Text className="text-[12px] font-normal tracking-normal text-[var(--muted)]"> {unit}</Text> : null}
      </Text>
      {hasChange ? (
        <Text className="text-xs font-normal text-[var(--muted)] tabular-nums">
          <Text className={cn('font-semibold', isUp ? 'text-[var(--success)]' : 'text-[var(--danger)]')}>
            {`${isUp ? '▲' : '▼'} ${Math.abs(Math.round(changePct))}%`}
          </Text>
        </Text>
      ) : null}
    </Card>
  );
}
