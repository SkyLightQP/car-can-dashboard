import { TireStatusText } from '@/components/TireStatusText';
import type { TireReading } from '@car-can-collector/domain/types/dashboard';

export function TireValue({ reading }: { reading: TireReading }) {
  return (
    <div className="flex flex-col">
      <span className="text-[11px] text-[var(--muted)] sm:text-xs">
        {reading.label}
        <TireStatusText status={reading.status} />
      </span>
      <span className="text-xl font-semibold whitespace-nowrap tabular-nums sm:text-[26px]">
        {reading.pressurePsi === null ? '-' : reading.pressurePsi.toFixed(1)}
        <span className="text-[11px] font-normal text-[var(--muted)] sm:text-xs"> psi</span>
      </span>
    </div>
  );
}
