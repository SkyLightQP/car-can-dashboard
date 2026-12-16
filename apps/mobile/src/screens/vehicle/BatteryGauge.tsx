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
import { Card, Chip } from 'heroui-native';
import { Text, View } from 'react-native';

import { CardHeading } from '@/components/CardHeading';

const lowZoneWidth = `${BATTERY_GAUGE_LOW_ZONE_PERCENT}%` as const;
const normalZoneWidth = `${BATTERY_GAUGE_NORMAL_ZONE_PERCENT}%` as const;
const scaleLabelClassName = 'text-[11px] leading-normal font-normal text-[var(--muted)] tabular-nums';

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
    <Card className="gap-3.5 rounded-2xl p-4">
      <CardHeading
        aside={
          reading ? (
            <Text className="text-xs font-normal text-[var(--muted)]">
              {reading.engineOn ? '시동 중 기준' : '시동 꺼짐 기준'}
            </Text>
          ) : null
        }
        title="배터리"
      />
      <View className="flex-row items-baseline gap-1.5">
        <Text className="text-[40px] leading-none font-semibold tracking-[-1.2px] text-foreground tabular-nums">
          {voltageText}
        </Text>
        <Text className="text-[15px] leading-normal font-normal text-[var(--muted)]">V</Text>
        <Chip
          className="ml-2 self-center rounded-full px-1"
          color={reading ? statusChipColor(reading.status) : 'default'}
          size="sm"
          variant="soft"
        >
          <Chip.Label className="px-0.5 font-semibold">{reading ? statusLabel(reading.status) : '미수신'}</Chip.Label>
        </Chip>
      </View>
      <View className="flex-col gap-1.5">
        <View className="relative h-2.5 flex-row" {...meterProps}>
          <View className="rounded-l-full bg-[var(--zone-low)]" style={{ width: lowZoneWidth }} />
          <View className="bg-[var(--zone-normal)]" style={{ width: normalZoneWidth }} />
          <View className="flex-1 rounded-r-full bg-[var(--zone-charging)]" />
          {reading ? (
            <View
              className="absolute -top-1 -ml-0.5 h-[18px] w-1 rounded-[2px] bg-[var(--foreground)]"
              style={{ left: `${batteryGaugePercent(reading.voltage)}%` }}
            />
          ) : null}
        </View>
        <View aria-hidden className="flex-row">
          <Text className={scaleLabelClassName} style={{ width: lowZoneWidth }}>
            {BATTERY_GAUGE_MIN_VOLTAGE}V
          </Text>
          <Text className={scaleLabelClassName} style={{ width: normalZoneWidth }}>
            {BATTERY_CHECK_VOLTAGE}V 점검
          </Text>
          <View className="flex-1 flex-row justify-between gap-1">
            <Text className={scaleLabelClassName}>{BATTERY_GAUGE_CHARGING_VOLTAGE}V 충전</Text>
            <Text className={scaleLabelClassName}>{BATTERY_GAUGE_MAX_VOLTAGE}V</Text>
          </View>
        </View>
      </View>
    </Card>
  );
}
