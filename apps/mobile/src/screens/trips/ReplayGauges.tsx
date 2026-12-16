import { ACCEL_GAUGE_MAX_PCT, BRAKE_GAUGE_MAX_BAR, SPEED_GAUGE_MAX_KPH } from '@car-can-collector/domain/drive-replay';
import type { DriveReplayPoint } from '@car-can-collector/trpc';
import { cn } from 'heroui-native';
import { Text, View } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

const STEERING_WHEEL_SIZE = 84;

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
    <View className="flex-col gap-[5px]">
      <View className="flex-row justify-between">
        <Text className="text-xs font-normal text-[var(--muted)]">{label}</Text>
        <Text className="text-xs font-semibold text-foreground tabular-nums">{valueText}</Text>
      </View>
      <View
        accessibilityLabel={label}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max, now: meterValue, text: valueText }}
        className="h-2 overflow-hidden rounded-full bg-[var(--separator)]"
      >
        <View className={cn('h-full rounded-full', fillClass)} style={{ width: `${(meterValue / max) * 100}%` }} />
      </View>
    </View>
  );
}

export function ReplayGauges({ point, clock }: { point: DriveReplayPoint; clock: string }) {
  const [foreground, accent] = useCSSVariable(['--foreground', '--accent']).map(String);
  const speed = Math.round(point.speedKph);
  const steering = point.steeringDeg.toFixed(0);

  return (
    <View className="flex-col gap-3.5 px-4 pt-5 pb-2">
      <View className="flex-row items-center gap-3">
        <View className="min-w-0 flex-1 flex-col">
          <Text className="text-xs font-normal tracking-[0.96px] text-[var(--muted)] tabular-nums">{clock}</Text>
          <Text className="text-[76px] leading-none font-semibold tracking-[-3.8px] text-foreground tabular-nums">
            {speed}
          </Text>
          <Text className="text-xs font-normal text-[var(--muted)]">km/h</Text>
        </View>

        <View className="flex-col items-center gap-1">
          <Svg
            accessibilityLabel={`조향 ${steering}°`}
            accessible
            height={STEERING_WHEEL_SIZE}
            role="img"
            viewBox="0 0 64 64"
            width={STEERING_WHEEL_SIZE}
          >
            <G stroke={foreground} strokeLinecap="round" transform={`rotate(${point.steeringDeg} 32 32)`}>
              <Circle cx="32" cy="32" fill="none" r="26" strokeWidth="5" />
              <Path d="M6 32h21M37 32h21M32 37v21" strokeWidth="4.5" />
              <Circle cx="32" cy="6" fill={accent} r="3" stroke="none" />
            </G>
          </Svg>
          <Text
            accessibilityElementsHidden
            className="text-xs font-normal text-[var(--muted)] tabular-nums"
            importantForAccessibility="no"
          >
            조향 {steering}°
          </Text>
        </View>
      </View>

      <View className="flex-col gap-3.5">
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
      </View>
    </View>
  );
}
