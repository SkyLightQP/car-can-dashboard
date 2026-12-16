import { Card } from '@heroui/react';

import { TireStatusText, tireFillByStatus } from '@/components/TirePressureDiagram';
import type { TireReading } from '@car-can-collector/domain/types/dashboard';

const MARKER_PERCENT_PER_PSI = 10;

function signed(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}`;
}

export function TireDeviationCard({ tire }: { tire: TireReading }) {
  const deviationPsi = tire.pressurePsi === null ? null : tire.pressurePsi - tire.recommendedPsi;
  const markerPercent =
    deviationPsi === null ? null : Math.min(Math.max(50 + deviationPsi * MARKER_PERCENT_PER_PSI, 0), 100);

  return (
    <Card className="gap-2 p-4 sm:gap-2.5 sm:p-5">
      <span className="text-xs text-[var(--muted)] sm:text-[13px]">
        {tire.label}
        <TireStatusText status={tire.status} />
      </span>
      <span className="text-[28px] leading-[1.1] font-semibold tracking-[-0.02em] tabular-nums sm:text-4xl">
        {tire.pressurePsi === null ? '-' : tire.pressurePsi.toFixed(1)}
        <span className="text-xs font-normal tracking-normal text-[var(--muted)] sm:text-[13px]"> psi</span>
      </span>
      <div aria-hidden className="relative my-1 h-1.5 rounded-full bg-[var(--separator)]">
        <span className="absolute -top-1 left-1/2 h-3.5 w-0.5 -translate-x-1/2 rounded-[1px] bg-[var(--muted)] opacity-60" />
        {markerPercent === null || !tire.status ? null : (
          <span
            className="absolute -top-[3px] size-3 -translate-x-1/2 rounded-full"
            style={{ left: `${markerPercent}%`, background: tireFillByStatus[tire.status] }}
          />
        )}
      </div>
      <span className="text-xs text-[var(--muted)] tabular-nums">
        {deviationPsi === null
          ? `권장 ${tire.recommendedPsi} psi · 센서 미수신`
          : `권장 ${tire.recommendedPsi} psi · 편차 ${signed(deviationPsi)}`}
      </span>
    </Card>
  );
}
