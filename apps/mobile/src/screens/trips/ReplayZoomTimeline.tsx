import { formatKstTime } from '@car-can-collector/domain/datetime';
import {
  replaySpeedCeilingKph,
  replayTotalMs,
  sampleReplay,
  speedGridKph,
  toZoomStrip,
  ZOOM_SPAN_MS,
  zoomAnchorMs,
} from '@car-can-collector/domain/drive-replay';
import type { DriveReplay } from '@car-can-collector/trpc';
import { useMemo, useState } from 'react';
import { type AccessibilityActionEvent, Text, View } from 'react-native';
import { GestureDetector, type PanGestureConfig, usePanGesture } from 'react-native-gesture-handler';
import { type SharedValue, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { ZoomStrip } from '@/screens/trips/ZoomStrip';

const ACCESSIBILITY_STEP_MS = 1000;
const DRAG_SLOP = 8;

interface ReplayZoomTimelineProps {
  sessions: DriveReplay;
  positionMs: number;
  playheadMs: SharedValue<number>;
  playbackHeld: SharedValue<boolean>;
  onScrub: (positionMs: number) => void;
}

export function ReplayZoomTimeline({
  sessions,
  positionMs,
  playheadMs,
  playbackHeld,
  onScrub,
}: ReplayZoomTimelineProps) {
  const [graphWidth, setGraphWidth] = useState(0);
  const dragStartMs = useSharedValue(0);
  const totalMs = replayTotalMs(sessions);
  const { point } = sampleReplay(sessions, positionMs);
  const readout = `${formatKstTime(point.t)} · ${Math.round(point.speedKph)} km/h`;

  const anchorMs = zoomAnchorMs(positionMs);
  const ceilingKph = useMemo(() => replaySpeedCeilingKph(sessions), [sessions]);
  const strip = useMemo(() => toZoomStrip(sessions, ceilingKph, anchorMs), [sessions, ceilingKph, anchorMs]);

  const dragConfig = useMemo<PanGestureConfig>(
    () => ({
      activeOffsetX: [-DRAG_SLOP, DRAG_SLOP],
      failOffsetY: [-DRAG_SLOP, DRAG_SLOP],
      onActivate: () => {
        'worklet';
        playbackHeld.set(true);
        dragStartMs.set(playheadMs.get());
        scheduleOnRN(onScrub, playheadMs.get());
      },
      onUpdate: ({ translationX }) => {
        'worklet';
        const draggedMs = (translationX / graphWidth) * ZOOM_SPAN_MS;
        playheadMs.set(Math.min(Math.max(dragStartMs.get() - draggedMs, 0), totalMs));
      },
      onDeactivate: () => {
        'worklet';
        scheduleOnRN(onScrub, playheadMs.get());
      },
    }),
    [dragStartMs, playheadMs, playbackHeld, graphWidth, totalMs, onScrub]
  );
  const drag = usePanGesture(dragConfig);

  const stepTo = (nextMs: number) => {
    const steppedMs = Math.min(Math.max(nextMs, 0), totalMs);
    playbackHeld.set(true);
    playheadMs.set(steppedMs);
    onScrub(steppedMs);
  };

  const stepPosition = ({ nativeEvent }: AccessibilityActionEvent) => {
    if (nativeEvent.actionName === 'increment') stepTo(positionMs + ACCESSIBILITY_STEP_MS);
    if (nativeEvent.actionName === 'decrement') stepTo(positionMs - ACCESSIBILITY_STEP_MS);
  };

  return (
    <View className="flex-col gap-2 pt-2">
      <Text className="text-[13px] leading-normal font-semibold text-foreground tabular-nums">{readout}</Text>
      <GestureDetector gesture={drag}>
        <View
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          accessibilityLabel="확대 재생 위치"
          accessibilityRole="adjustable"
          accessibilityValue={{ min: 0, max: totalMs, now: Math.round(positionMs), text: readout }}
          accessible
          className="relative h-[120px] rounded-md"
          onAccessibilityAction={stepPosition}
          onLayout={({ nativeEvent }) => setGraphWidth(nativeEvent.layout.width)}
        >
          <View className="pointer-events-none absolute inset-0 overflow-hidden rounded-md">
            {graphWidth > 0 ? <ZoomStrip graphWidth={graphWidth} playheadMs={playheadMs} strip={strip} /> : null}
            <View className="absolute inset-x-0 top-0 bottom-5">
              {speedGridKph(ceilingKph).map((kph) => (
                <View
                  className="absolute inset-x-0 border-t border-[var(--separator)]"
                  key={kph}
                  style={{ top: `${(1 - kph / ceilingKph) * 100}%` }}
                >
                  <Text className="absolute top-0.5 left-0 rounded-sm bg-[var(--surface)] px-1 text-[11px] leading-4 font-normal text-[var(--muted)] tabular-nums">
                    {kph}
                  </Text>
                </View>
              ))}
              <View className="absolute inset-x-0 bottom-0 h-px bg-[var(--separator)]" />
              <View className="absolute inset-y-0 left-1/2 -ml-px w-0.5 bg-[var(--foreground)]" />
            </View>
          </View>
        </View>
      </GestureDetector>
    </View>
  );
}
