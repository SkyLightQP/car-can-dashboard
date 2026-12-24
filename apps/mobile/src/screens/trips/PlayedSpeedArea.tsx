import { playedRatioOf, SPEED_PATH_HEIGHT, SPEED_PATH_WIDTH } from '@car-can-collector/domain/drive-replay';
import { memo } from 'react';
import { View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

interface PlayedSpeedAreaProps {
  path: string;
  offsetMs: number;
  durationMs: number;
  segmentWidth: number;
  playheadMs: SharedValue<number>;
  chartBar: string;
  accent: string;
}

export const PlayedSpeedArea = memo(function PlayedSpeedArea({
  path,
  offsetMs,
  durationMs,
  segmentWidth,
  playheadMs,
  chartBar,
  accent,
}: PlayedSpeedAreaProps) {
  const progressStyle = useAnimatedStyle(() => ({
    width: `${playedRatioOf({ offsetMs, durationMs }, playheadMs.get()) * 100}%`,
  }));
  const viewBox = `0 0 ${SPEED_PATH_WIDTH} ${SPEED_PATH_HEIGHT}`;

  return (
    <View className="pointer-events-none absolute inset-0 overflow-hidden rounded-md">
      <Svg height="100%" preserveAspectRatio="none" viewBox={viewBox} width="100%">
        <Path d={path} fill={chartBar} />
      </Svg>
      <Animated.View className="absolute inset-y-0 left-0 overflow-hidden" style={progressStyle}>
        <Svg height="100%" preserveAspectRatio="none" viewBox={viewBox} width={segmentWidth}>
          <Path d={path} fill={accent} />
        </Svg>
      </Animated.View>
      <View className="absolute inset-x-0 bottom-0 h-[3px] bg-[var(--default)]">
        <Animated.View className="h-full bg-[var(--accent)]" style={progressStyle} />
      </View>
    </View>
  );
});
