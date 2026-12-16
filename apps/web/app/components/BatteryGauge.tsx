import { Card, Chip } from '@heroui/react';

import { CardHeading } from '@/components/CardHeading';
import { statusChipColor, statusLabel } from '@car-can-collector/domain/status';
import type { BatteryReading } from '@car-can-collector/domain/types/dashboard';
import {
  BATTERY_CHECK_VOLTAGE,
  BATTERY_GAUGE_CHARGING_VOLTAGE,
  BATTERY_GAUGE_LOW_ZONE_PERCENT,
  BATTERY_GAUGE_MAX_VOLTAGE,
  BATTERY_GAUGE_MIN_VOLTAGE,
  BATTERY_GAUGE_NORMAL_ZONE_PERCENT,
  batteryGaugePercent,
} from '@car-can-collector/domain/vehicle-readings';

const lowZoneWidth = `${BATTERY_GAUGE_LOW_ZONE_PERCENT}%`;
const normalZoneWidth = `${BATTERY_GAUGE_NORMAL_ZONE_PERCENT}%`;

export function BatteryGauge({ reading }: { reading: BatteryReading | null }) {
  const voltageText = reading ? reading.voltage.toFixed(1) : '-';
  const meterProps = reading
    ? ({
        role: 'meter',
        'aria-label': '배터리 전압',
        'aria-valuemin': BATTERY_GAUGE_MIN_VOLTAGE,
        'aria-valuemax': BATTERY_GAUGE_MAX_VOLTAGE,
        'aria-valuenow': Math.min(Math.max(reading.voltage, BATTERY_GAUGE_MIN_VOLTAGE), BATTERY_GAUGE_MAX_VOLTAGE),
        'aria-valuetext': `${voltageText} V`,
      } as const)
    : ({ 'aria-hidden': true } as const);

  return (
    <Card className="gap-3.5 p-4 sm:gap-4 sm:p-5">
      <CardHeading
        aside={
          reading ? (
            <span className="text-xs text-[var(--muted)]">{reading.engineOn ? '시동 중 기준' : '시동 꺼짐 기준'}</span>
          ) : null
        }
        title="배터리"
      />
      <div className="flex items-baseline gap-1.5">
        <span className="text-[40px] leading-none font-semibold tracking-[-0.03em] tabular-nums sm:text-5xl">
          {voltageText}
        </span>
        <span className="text-[15px] text-[var(--muted)] sm:text-base">V</span>
        <Chip
          className="ml-2 self-center"
          color={reading ? statusChipColor(reading.status) : 'default'}
          size="sm"
          variant="soft"
        >
          <Chip.Label>{reading ? statusLabel(reading.status) : '미수신'}</Chip.Label>
        </Chip>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="relative flex h-2.5" {...meterProps}>
          <span className="rounded-l-full bg-[var(--zone-low)]" style={{ width: lowZoneWidth }} />
          <span className="bg-[var(--zone-normal)]" style={{ width: normalZoneWidth }} />
          <span className="flex-1 rounded-r-full bg-[var(--zone-charging)]" />
          {reading ? (
            <span
              className="absolute -top-1 h-[18px] w-1 -translate-x-1/2 rounded-[2px] bg-[var(--foreground)]"
              style={{ left: `${batteryGaugePercent(reading.voltage)}%` }}
            />
          ) : null}
        </div>
        <div aria-hidden className="flex text-[11px] text-[var(--muted)] tabular-nums">
          <span style={{ width: lowZoneWidth }}>{BATTERY_GAUGE_MIN_VOLTAGE}V</span>
          <span style={{ width: normalZoneWidth }}>{BATTERY_CHECK_VOLTAGE}V 점검</span>
          <span className="flex flex-1 justify-between gap-1">
            <span>{BATTERY_GAUGE_CHARGING_VOLTAGE}V 충전</span>
            <span>{BATTERY_GAUGE_MAX_VOLTAGE}V</span>
          </span>
        </div>
      </div>
    </Card>
  );
}
