import { formatKstTime } from '@car-can-collector/domain/datetime';
import { formatGapLabel, replayTotalMs, sampleReplay, toReplaySegments } from '@car-can-collector/domain/drive-replay';
import type { DriveReplay } from '@car-can-collector/trpc';
import { Fragment, useMemo, useRef, useState } from 'react';
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type LayoutRectangle,
  Text,
  View,
} from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import { useCSSVariable } from 'uniwind';

import { PlayedSpeedArea } from '@/screens/trips/PlayedSpeedArea';
import { ScrubTooltip } from '@/screens/trips/ScrubTooltip';
import { ZoomWindowMarker } from '@/screens/trips/ZoomWindowMarker';

const ACCESSIBILITY_STEP_MS = 5000;

interface ReplayTimelineProps {
  sessions: DriveReplay;
  positionMs: number;
  playheadMs: SharedValue<number>;
  onSeek: (positionMs: number) => void;
}

interface ScrubState {
  segmentIndex: number;
  ratio: number;
}

interface TouchStart {
  locationX: number;
  pageX: number;
}

export function ReplayTimeline({ sessions, positionMs, playheadMs, onSeek }: ReplayTimelineProps) {
  const [scrub, setScrub] = useState<ScrubState | null>(null);
  const [segmentFrames, setSegmentFrames] = useState<LayoutRectangle[]>([]);
  const touchStart = useRef<TouchStart>({ locationX: 0, pageX: 0 });
  const [chartBar, accent] = useCSSVariable(['--chart-bar', '--accent']).map(String);
  const totalMs = replayTotalMs(sessions);
  const { point } = sampleReplay(sessions, positionMs);

  const segments = useMemo(() => toReplaySegments(sessions), [sessions]);

  const seekTo = (nextMs: number) => onSeek(Math.min(Math.max(nextMs, 0), totalMs));

  const scrubTo = (segmentIndex: number, pageX: number) => {
    const segmentFrame = segmentFrames[segmentIndex];
    if (!segmentFrame) return;

    const { offsetMs, durationMs } = segments[segmentIndex];
    const touchX = touchStart.current.locationX + pageX - touchStart.current.pageX;
    const ratio = Math.min(Math.max(touchX / segmentFrame.width, 0), 1);
    setScrub({ segmentIndex, ratio });
    seekTo(offsetMs + ratio * durationMs);
  };

  const startScrub = (segmentIndex: number, { nativeEvent }: GestureResponderEvent) => {
    touchStart.current = { locationX: nativeEvent.locationX, pageX: nativeEvent.pageX };
    scrubTo(segmentIndex, nativeEvent.pageX);
    return true;
  };

  const placeSegment = (segmentIndex: number, frame: LayoutRectangle) => {
    setSegmentFrames((frames) => {
      const placedFrames = [...frames];
      placedFrames[segmentIndex] = frame;
      return placedFrames;
    });
  };

  const stepPosition = ({ nativeEvent }: AccessibilityActionEvent) => {
    if (nativeEvent.actionName === 'increment') seekTo(positionMs + ACCESSIBILITY_STEP_MS);
    if (nativeEvent.actionName === 'decrement') seekTo(positionMs - ACCESSIBILITY_STEP_MS);
  };

  const scrubbedSegment = scrub ? segments[scrub.segmentIndex] : undefined;
  const scrubPoint =
    scrub && scrubbedSegment
      ? sampleReplay(sessions, scrubbedSegment.offsetMs + scrub.ratio * scrubbedSegment.durationMs).point
      : null;

  return (
    <View
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      accessibilityLabel="재생 위치"
      accessibilityRole="adjustable"
      accessibilityValue={{
        min: 0,
        max: totalMs,
        now: Math.round(positionMs),
        text: `${formatKstTime(point.t)} · ${Math.round(point.speedKph)} km/h`,
      }}
      accessible
      className="flex-row items-end gap-1 rounded-md"
      onAccessibilityAction={stepPosition}
    >
      {segments.map(({ session, durationMs, offsetMs, path }, index) => {
        const scrubRatio = scrub?.segmentIndex === index ? scrub.ratio : null;

        return (
          <Fragment key={session.startedAt}>
            {index > 0 ? (
              <Text
                className="min-w-0 shrink self-center px-1 text-[11px] leading-normal font-normal text-[var(--muted)]"
                numberOfLines={1}
              >
                ⋯ {formatGapLabel(Date.parse(session.startedAt) - Date.parse(sessions[index - 1].endedAt))} ⋯
              </Text>
            ) : null}
            <View
              className="relative h-8 min-w-3"
              onLayout={({ nativeEvent }) => placeSegment(index, nativeEvent.layout)}
              onResponderGrant={(event) => startScrub(index, event)}
              onResponderMove={({ nativeEvent }) => scrubTo(index, nativeEvent.pageX)}
              onResponderRelease={() => setScrub(null)}
              onResponderTerminate={() => setScrub(null)}
              onResponderTerminationRequest={() => false}
              onStartShouldSetResponder={() => true}
              style={{ flexGrow: durationMs, flexBasis: 0 }}
            >
              <PlayedSpeedArea
                accent={accent}
                chartBar={chartBar}
                durationMs={durationMs}
                offsetMs={offsetMs}
                path={path}
                playheadMs={playheadMs}
                segmentWidth={segmentFrames[index]?.width ?? 0}
              />
              {segmentFrames[index] ? (
                <ZoomWindowMarker
                  durationMs={durationMs}
                  offsetMs={offsetMs}
                  playheadMs={playheadMs}
                  segmentWidth={segmentFrames[index].width}
                />
              ) : null}
              {scrubRatio === null ? null : (
                <View
                  className="pointer-events-none absolute inset-y-0 w-px bg-[var(--foreground)] opacity-40"
                  style={{ left: `${scrubRatio * 100}%` }}
                />
              )}
            </View>
          </Fragment>
        );
      })}
      {scrub && scrubPoint ? (
        <ScrubTooltip point={scrubPoint} ratio={scrub.ratio} segmentFrame={segmentFrames[scrub.segmentIndex]} />
      ) : null}
    </View>
  );
}
