import { Card } from '@heroui/react';

import { tireFillByStatus } from '@/components/TirePressureDiagram';
import { TireStatusText } from '@/components/TireStatusText';
import type { TireReading } from '@car-can-collector/domain/types/dashboard';
import { formatPsiDeviation, tireDeviationOf } from '@car-can-collector/domain/vehicle-readings';

export function TireDeviationCard({ tire }: { tire: TireReading }) {
  const deviation = tireDeviationOf(tire);

  return (
    <Card className="gap-2 p-4 sm:gap-2.5 sm:p-5">
      <span className="text-xs text-[var(--muted)] sm:text-[13px]">
        {tire.label}
        <TireStatusText status={tire.status} />
      </span>
      <span className="text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] whitespace-nowrap tabular-nums sm:text-4xl">
        {tire.pressurePsi === null ? '-' : tire.pressurePsi.toFixed(1)}
        <span className="text-xs font-normal tracking-normal text-[var(--muted)] sm:text-[13px]"> psi</span>
      </span>
      <div aria-hidden className="relative my-1 h-1.5 rounded-full bg-[var(--separator)]">
        <span className="absolute -top-1 left-1/2 h-3.5 w-0.5 -translate-x-1/2 rounded-[1px] bg-[var(--muted)] opacity-60" />
        {deviation === null || !tire.status ? null : (
          <span
            className="absolute -top-[3px] size-3 -translate-x-1/2 rounded-full"
            style={{ left: `${deviation.markerPercent}%`, background: tireFillByStatus[tire.status] }}
          />
        )}
      </div>
      <span className="text-xs text-[var(--muted)] tabular-nums">
        {deviation === null
          ? `권장 ${tire.recommendedPsi} psi · 센서 미수신`
          : `권장 ${tire.recommendedPsi} psi · 편차 ${formatPsiDeviation(deviation.deviationPsi)}`}
      </span>
    </Card>
  );
}
