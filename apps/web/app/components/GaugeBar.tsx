import { cn } from '@/libs/utils';

interface GaugeBarProps {
  label: string;
  value: number;
  max: number;
  valueText: string;
  fillClass: string;
}

export function GaugeBar({ label, value, max, valueText, fillClass }: GaugeBarProps) {
  const meterValue = Math.min(Math.max(value, 0), max);

  return (
    <div className="flex flex-col gap-[5px] sm:gap-1.5">
      <div className="flex justify-between text-xs text-[var(--muted)] sm:text-[13px]">
        <span>{label}</span>
        <span className="font-semibold whitespace-nowrap text-[var(--foreground)] tabular-nums">{valueText}</span>
      </div>
      <div
        aria-label={label}
        aria-valuemax={max}
        aria-valuemin={0}
        aria-valuenow={meterValue}
        aria-valuetext={valueText}
        className="h-2 overflow-hidden rounded-full bg-[var(--separator)] sm:h-2.5"
        role="meter"
      >
        <div className={cn('h-full rounded-full', fillClass)} style={{ width: `${(meterValue / max) * 100}%` }} />
      </div>
    </div>
  );
}
