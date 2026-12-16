import { statusLabel } from '@car-can-collector/domain/status';
import type { StatusLevel, TireReading } from '@car-can-collector/domain/types/dashboard';
import { formatPsiDeviation, tireDeviationOf } from '@car-can-collector/domain/vehicle-readings';
import { Card, cn } from 'heroui-native';
import { Text, View } from 'react-native';

const tireMarkerClassByStatus: Record<StatusLevel, string> = {
  normal: 'bg-[var(--accent)]',
  warning: 'bg-[var(--warning)]',
  critical: 'bg-[var(--danger)]',
};

const tireStatusTextClass: Record<StatusLevel, string | null> = {
  normal: null,
  warning: 'text-[var(--warning)]',
  critical: 'text-[var(--danger)]',
};

export function TireStatusText({ status }: { status: StatusLevel | null }) {
  const textClass = status ? tireStatusTextClass[status] : null;
  if (!status || !textClass) return null;

  return <Text className={cn('font-semibold', textClass)}>{` · ${statusLabel(status)}`}</Text>;
}

export function TireDeviationCard({ tire }: { tire: TireReading }) {
  const deviation = tireDeviationOf(tire);

  return (
    <Card className="grow basis-[40%] gap-2 rounded-2xl p-4">
      <Text className="text-xs font-normal text-[var(--muted)]">
        {tire.label}
        <TireStatusText status={tire.status} />
      </Text>
      <Text className="text-[28px] leading-[1.1] font-semibold tracking-[-0.56px] text-foreground tabular-nums">
        {tire.pressurePsi === null ? '-' : tire.pressurePsi.toFixed(1)}
        <Text className="text-[12px] font-normal tracking-normal text-[var(--muted)]"> psi</Text>
      </Text>
      <View aria-hidden className="relative my-1 h-1.5 rounded-full bg-[var(--separator)]">
        <View className="absolute -top-1 left-1/2 -ml-px h-3.5 w-0.5 rounded-[1px] bg-[var(--muted)] opacity-60" />
        {deviation === null || !tire.status ? null : (
          <View
            className={cn('absolute -top-[3px] -ml-1.5 size-3 rounded-full', tireMarkerClassByStatus[tire.status])}
            style={{ left: `${deviation.markerPercent}%` }}
          />
        )}
      </View>
      <Text className="text-xs font-normal text-[var(--muted)] tabular-nums">
        {deviation === null
          ? `권장 ${tire.recommendedPsi} psi · 센서 미수신`
          : `권장 ${tire.recommendedPsi} psi · 편차 ${formatPsiDeviation(deviation.deviationPsi)}`}
      </Text>
    </Card>
  );
}
