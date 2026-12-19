import { ACCEL_GAUGE_MAX_PCT, BRAKE_GAUGE_MAX_BAR, SPEED_GAUGE_MAX_KPH } from '@car-can-collector/domain/drive-replay';
import { cn } from '@/libs/utils';
import type { DriveReplayPoint } from '@car-can-collector/trpc';

interface GaugeBarProps {
  label: string;
  value: number;
  max: number;
  valueText: string;
  fillClass: string;
}

function GaugeBar({ label, value, max, valueText, fillClass }: GaugeBarProps) {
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

export function ReplayGauges({ point, clock }: { point: DriveReplayPoint; clock: string }) {
  const speed = Math.round(point.speedKph);
  const steering = point.steeringDeg.toFixed(0);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-3.5 px-4 pt-5 pb-2 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto] lg:gap-8 lg:py-7">
      <div className="flex flex-col">
        <span className="text-xs tracking-[0.08em] text-[var(--muted)] tabular-nums sm:text-[13px]">{clock}</span>
        <span className="text-[76px] leading-none font-semibold tracking-[-0.05em] tabular-nums lg:text-[96px]">
          {speed}
        </span>
        <span className="text-xs text-[var(--muted)] sm:text-[13px]">km/h</span>
      </div>

      <div className="order-last col-span-2 flex flex-col gap-3.5 lg:order-none lg:col-span-1 lg:gap-[18px]">
        <GaugeBar
          fillClass="bg-[var(--success)]"
          label="악셀"
          max={ACCEL_GAUGE_MAX_PCT}
          value={point.accelPct}
          valueText={`${point.accelPct.toFixed(0)}%`}
        />
        <GaugeBar
          fillClass="bg-[var(--danger)]"
          label="브레이크"
          max={BRAKE_GAUGE_MAX_BAR}
          value={point.brakeBar}
          valueText={`${point.brakeBar.toFixed(1)} bar`}
        />
        <GaugeBar
          fillClass="bg-[var(--accent)]"
          label={`속도 (최대 ${SPEED_GAUGE_MAX_KPH})`}
          max={SPEED_GAUGE_MAX_KPH}
          value={point.speedKph}
          valueText={`${speed} km/h`}
        />
      </div>

      <div className="flex flex-col items-center gap-1 lg:gap-1.5">
        <svg aria-label={`조향 ${steering}°`} className="size-[84px] lg:size-[104px]" role="img" viewBox="0 0 64 64">
          <g stroke="var(--foreground)" strokeLinecap="round" transform={`rotate(${point.steeringDeg} 32 32)`}>
            <circle cx="32" cy="32" fill="none" r="26" strokeWidth="5" />
            <path d="M6 32h21M37 32h21M32 37v21" strokeWidth="4.5" />
            <circle cx="32" cy="6" fill="var(--accent)" r="3" stroke="none" />
          </g>
        </svg>
        <span aria-hidden className="text-xs text-[var(--muted)] tabular-nums">
          조향 {steering}°
        </span>
      </div>
    </div>
  );
}
