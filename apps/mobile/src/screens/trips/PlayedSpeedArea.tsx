import { playedRatioOf, SPEED_PATH_HEIGHT, SPEED_PATH_WIDTH } from '@car-can-collector/domain/drive-replay';
import { memo } from 'react';
import { View } from 'react-native';
import Animated, { type SharedValue, useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { ClipPath, Defs, Path, Rect } from 'react-native-svg';

const PLAYED_CLIP_ID = 'played';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

interface PlayedSpeedAreaProps {
  path: string;
  offsetMs: number;
  durationMs: number;
  playheadMs: SharedValue<number>;
  chartBar: string;
  accent: string;
}

export const PlayedSpeedArea = memo(function PlayedSpeedArea({
  path,
  offsetMs,
  durationMs,
  playheadMs,
  chartBar,
  accent,
}: PlayedSpeedAreaProps) {
  const clipProps = useAnimatedProps(() => ({
    width: playedRatioOf({ offsetMs, durationMs }, playheadMs.get()) * SPEED_PATH_WIDTH,
  }));
  const progressStyle = useAnimatedStyle(() => ({
    width: `${playedRatioOf({ offsetMs, durationMs }, playheadMs.get()) * 100}%`,
  }));

  return (
    <View className="pointer-events-none absolute inset-0 overflow-hidden rounded-md">
      <Svg
        height="100%"
        preserveAspectRatio="none"
        viewBox={`0 0 ${SPEED_PATH_WIDTH} ${SPEED_PATH_HEIGHT}`}
        width="100%"
      >
        <Defs>
          <ClipPath id={PLAYED_CLIP_ID}>
            <AnimatedRect animatedProps={clipProps} height={SPEED_PATH_HEIGHT} />
          </ClipPath>
        </Defs>
        <Path d={path} fill={chartBar} />
        <Path clipPath={`url(#${PLAYED_CLIP_ID})`} d={path} fill={accent} />
      </Svg>
      <View className="absolute inset-x-0 bottom-0 h-[3px] bg-[var(--default)]">
        <Animated.View className="h-full bg-[var(--accent)]" style={progressStyle} />
      </View>
    </View>
  );
});
