import { statusLabel } from '@car-can-collector/domain/status';
import type { StatusLevel, TirePosition, TireReading } from '@car-can-collector/domain/types/dashboard';

const tireOrigin: Record<TirePosition, { x: number; y: number }> = {
  frontLeft: { x: 8, y: 44 },
  frontRight: { x: 96, y: 44 },
  rearLeft: { x: 8, y: 172 },
  rearRight: { x: 96, y: 172 },
};

export const tireFillByStatus: Record<StatusLevel, string> = {
  normal: 'var(--accent)',
  warning: 'var(--warning)',
  critical: 'var(--danger)',
};

const tireStatusTextClass: Record<StatusLevel, string | null> = {
  normal: null,
  warning: 'text-[var(--warning)]',
  critical: 'text-[var(--danger)]',
};

export function TireStatusText({ status }: { status: StatusLevel | null }) {
  const textClass = status ? tireStatusTextClass[status] : null;
  if (!status || !textClass) return null;

  return <span className={`font-semibold ${textClass}`}>{` · ${statusLabel(status)}`}</span>;
}

function TireValue({ reading }: { reading: TireReading }) {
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

export function TirePressureDiagram({ readings }: { readings: TireReading[] }) {
  const leftSide = readings.filter(({ position }) => position.endsWith('Left'));
  const rightSide = readings.filter(({ position }) => position.endsWith('Right'));

  return (
    <div className="grid grid-cols-[minmax(0,1fr)_80px_minmax(0,1fr)] items-center gap-2.5 sm:grid-cols-[minmax(0,1fr)_112px_minmax(0,1fr)] sm:gap-3">
      <div className="flex flex-col gap-[52px] text-right sm:gap-[88px]">
        {leftSide.map((reading) => (
          <TireValue key={reading.position} reading={reading} />
        ))}
      </div>
      <svg aria-label="위에서 본 차량과 타이어 공기압" className="h-auto w-full" role="img" viewBox="0 0 120 260">
        {readings.map((reading) => (
          <rect
            fill={reading.status ? tireFillByStatus[reading.status] : 'var(--chart-bar)'}
            height="44"
            key={reading.position}
            rx="6"
            width="16"
            x={tireOrigin[reading.position].x}
            y={tireOrigin[reading.position].y}
          />
        ))}
        <rect
          fill="var(--surface)"
          height="240"
          rx="36"
          stroke="var(--car-outline)"
          strokeWidth="1.5"
          width="84"
          x="18"
          y="10"
        />
        <path d="M30 84 C40 74 80 74 90 84 L86 112 L34 112 Z" fill="var(--car-glass)" />
        <rect fill="var(--default)" height="60" rx="8" width="52" x="34" y="118" />
        <path d="M34 184 L86 184 L90 206 C80 214 40 214 30 206 Z" fill="var(--car-glass)" />
      </svg>
      <div className="flex flex-col gap-[52px] sm:gap-[88px]">
        {rightSide.map((reading) => (
          <TireValue key={reading.position} reading={reading} />
        ))}
      </div>
    </div>
  );
}
