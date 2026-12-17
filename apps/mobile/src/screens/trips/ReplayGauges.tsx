import {
  ACCEL_GAUGE_MAX_PCT,
  BRAKE_GAUGE_MAX_BAR,
  sampleReplay,
  SPEED_GAUGE_MAX_KPH,
} from '@car-can-collector/domain/drive-replay';
import type { DriveReplay, DriveReplayPoint } from '@car-can-collector/trpc';
import { cn } from 'heroui-native';
import { Text, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

const STEERING_WHEEL_SIZE = 84;

type GaugeMetric = 'accelPct' | 'brakeBar' | 'speedKph';

export function gaugeReadingsOf(point: DriveReplayPoint) {
  'worklet';
  const speed = Math.round(point.speedKph);

  return {
    speed: String(speed),
    steering: point.steeringDeg.toFixed(0),
    accel: `${point.accelPct.toFixed(0)}%`,
    brake: `${point.brakeBar.toFixed(1)} bar`,
    speedGauge: `${speed} km/h`,
  };
}

interface GaugeBarProps {
  label: string;
  metric: GaugeMetric;
  point: DriveReplayPoint;
  livePoint: SharedValue<DriveReplayPoint>;
  max: number;
  valueText: string;
  fillClass: string;
}

function GaugeBar({ label, metric, point, livePoint, max, valueText, fillClass }: GaugeBarProps) {
  const meterValue = Math.min(Math.max(point[metric], 0), max);
  const fillStyle = useAnimatedStyle(() => ({
    width: `${(Math.min(Math.max(livePoint.get()[metric], 0), max) / max) * 100}%`,
  }));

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
        <Animated.View className={cn('h-full rounded-full', fillClass)} style={fillStyle} />
      </View>
    </View>
  );
}

interface ReplayGaugesProps {
  sessions: DriveReplay;
  playheadMs: SharedValue<number>;
  point: DriveReplayPoint;
  clock: string;
}

export function ReplayGauges({ sessions, playheadMs, point, clock }: ReplayGaugesProps) {
  const [foreground, accent] = useCSSVariable(['--foreground', '--accent']).map(String);
  const readings = gaugeReadingsOf(point);
  const livePoint = useDerivedValue(() => sampleReplay(sessions, playheadMs.get()).point);
  const steeringStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${livePoint.get().steeringDeg}deg` }] }));

  return (
    <View className="flex-col gap-3.5 px-4 pt-5 pb-2">
      <View className="flex-row items-center gap-3">
        <View className="min-w-0 flex-1 flex-col">
          <Text className="text-xs font-normal tracking-[0.96px] text-[var(--muted)] tabular-nums">{clock}</Text>
          <Text className="text-[76px] leading-none font-semibold tracking-[-3.8px] text-foreground tabular-nums">
            {readings.speed}
          </Text>
          <Text className="text-xs font-normal text-[var(--muted)]">km/h</Text>
        </View>

        <View className="flex-col items-center gap-1">
          <Animated.View style={steeringStyle}>
            <Svg
              accessibilityLabel={`조향 ${readings.steering}°`}
              accessible
              height={STEERING_WHEEL_SIZE}
              role="img"
              viewBox="0 0 64 64"
              width={STEERING_WHEEL_SIZE}
            >
              <G stroke={foreground} strokeLinecap="round">
                <Circle cx="32" cy="32" fill="none" r="26" strokeWidth="5" />
                <Path d="M6 32h21M37 32h21M32 37v21" strokeWidth="4.5" />
                <Circle cx="32" cy="6" fill={accent} r="3" stroke="none" />
              </G>
            </Svg>
          </Animated.View>
          <Text
            accessibilityElementsHidden
            className="text-xs font-normal text-[var(--muted)] tabular-nums"
            importantForAccessibility="no"
          >
            조향 {readings.steering}°
          </Text>
        </View>
      </View>

      <View className="flex-col gap-3.5">
        <GaugeBar
          fillClass="bg-[var(--success)]"
          label="악셀"
          livePoint={livePoint}
          max={ACCEL_GAUGE_MAX_PCT}
          metric="accelPct"
          point={point}
          valueText={readings.accel}
        />
        <GaugeBar
          fillClass="bg-[var(--danger)]"
          label="브레이크"
          livePoint={livePoint}
          max={BRAKE_GAUGE_MAX_BAR}
          metric="brakeBar"
          point={point}
          valueText={readings.brake}
        />
        <GaugeBar
          fillClass="bg-[var(--accent)]"
          label={`속도 (최대 ${SPEED_GAUGE_MAX_KPH})`}
          livePoint={livePoint}
          max={SPEED_GAUGE_MAX_KPH}
          metric="speedKph"
          point={point}
          valueText={readings.speedGauge}
        />
      </View>
    </View>
  );
}
