import {
  SPEED_PATH_HEIGHT,
  SPEED_PATH_WIDTH,
  ZOOM_SPAN_MS,
  type ZoomStrip as ZoomStripData,
} from '@car-can-collector/domain/drive-replay';
import { memo } from 'react';
import { Text, View } from 'react-native';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

interface ZoomStripProps {
  strip: ZoomStripData;
  graphWidth: number;
  playheadMs: SharedValue<number>;
}

export const ZoomStrip = memo(function ZoomStrip({ strip, graphWidth, playheadMs }: ZoomStripProps) {
  const [chartBar, accent] = useCSSVariable(['--chart-bar', '--accent']).map(String);
  const moveStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: (0.5 - playheadMs.get() / ZOOM_SPAN_MS) * graphWidth }],
  }));

  const areaPath = strip.areaPaths.join('');
  const placement = {
    left: (strip.startMs / ZOOM_SPAN_MS) * graphWidth,
    width: (strip.durationMs / ZOOM_SPAN_MS) * graphWidth,
  };
  const viewBox = `0 0 ${SPEED_PATH_WIDTH} ${SPEED_PATH_HEIGHT}`;

  return (
    <>
      <View className="absolute inset-x-0 top-0 bottom-5 overflow-hidden">
        <Animated.View className="absolute inset-0" style={moveStyle}>
          <View className="absolute inset-y-0" style={placement}>
            <Svg height="100%" preserveAspectRatio="none" viewBox={viewBox} width="100%">
              <Path d={areaPath} fill={chartBar} />
            </Svg>
          </View>
        </Animated.View>
      </View>
      <View className="absolute top-0 bottom-5 left-0 w-1/2 overflow-hidden">
        <Animated.View className="absolute inset-0" style={moveStyle}>
          <View className="absolute inset-y-0" style={placement}>
            <Svg height="100%" preserveAspectRatio="none" viewBox={viewBox} width="100%">
              <Path d={areaPath} fill={accent} />
            </Svg>
          </View>
        </Animated.View>
      </View>
      <Animated.View className="absolute inset-0" style={moveStyle}>
        <View className="absolute inset-y-0" style={placement}>
          {strip.ticks.map(({ ratio, label }) => (
            <View
              className="absolute bottom-0 -ml-8 h-5 w-16 flex-col items-center"
              key={ratio}
              style={{ left: `${ratio * 100}%` }}
            >
              <View className="h-1 w-px bg-[var(--muted)]" />
              <Text className="text-[11px] leading-4 font-normal text-[var(--muted)] tabular-nums" numberOfLines={1}>
                {label}
              </Text>
            </View>
          ))}
          {strip.breaks.map(({ ratio, label }) => (
            <View
              className="absolute top-0 bottom-5 -ml-12 w-24 flex-col items-center"
              key={ratio}
              style={{ left: `${ratio * 100}%` }}
            >
              <Text
                className="rounded-sm bg-[var(--surface)] px-1 text-[11px] leading-4 font-normal text-[var(--muted)]"
                numberOfLines={1}
              >
                {label}
              </Text>
              <View className="flex-1 border-l border-dashed border-[var(--muted)]" />
            </View>
          ))}
        </View>
      </Animated.View>
    </>
  );
});
