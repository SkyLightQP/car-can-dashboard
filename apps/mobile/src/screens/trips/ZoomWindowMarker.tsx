import { playedRatioOf, ZOOM_SPAN_MS } from '@car-can-collector/domain/drive-replay';
import { memo } from 'react';
import Animated, { type SharedValue, useAnimatedStyle } from 'react-native-reanimated';

const MIN_MARKER_WIDTH = 3;

interface ZoomWindowMarkerProps {
  offsetMs: number;
  durationMs: number;
  segmentWidth: number;
  playheadMs: SharedValue<number>;
}

export const ZoomWindowMarker = memo(function ZoomWindowMarker({
  offsetMs,
  durationMs,
  segmentWidth,
  playheadMs,
}: ZoomWindowMarkerProps) {
  const windowStyle = useAnimatedStyle(() => {
    const windowStart = playedRatioOf({ offsetMs, durationMs }, playheadMs.get() - ZOOM_SPAN_MS / 2);
    const windowEnd = playedRatioOf({ offsetMs, durationMs }, playheadMs.get() + ZOOM_SPAN_MS / 2);

    return {
      left: Math.min(windowStart * segmentWidth, segmentWidth - MIN_MARKER_WIDTH),
      opacity: windowEnd > windowStart ? 0.3 : 0,
      width: Math.max((windowEnd - windowStart) * segmentWidth, MIN_MARKER_WIDTH),
    };
  });

  return (
    <Animated.View
      className="pointer-events-none absolute inset-y-0 rounded-[3px] bg-[var(--foreground)]"
      style={windowStyle}
    />
  );
});
