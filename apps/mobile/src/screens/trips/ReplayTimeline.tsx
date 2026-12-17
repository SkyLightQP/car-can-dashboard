import { formatKstTime } from '@car-can-collector/domain/datetime';
import {
  formatGapLabel,
  playedRatioOf,
  replayTotalMs,
  sampleReplay,
  SPEED_PATH_HEIGHT,
  SPEED_PATH_WIDTH,
  toReplaySegments,
} from '@car-can-collector/domain/drive-replay';
import type { DriveReplay, DriveReplayPoint } from '@car-can-collector/trpc';
import { Fragment, memo, useMemo, useRef, useState } from 'react';
import {
  type AccessibilityActionEvent,
  type GestureResponderEvent,
  type LayoutRectangle,
  Text,
  View,
} from 'react-native';
import Animated, { type SharedValue, useAnimatedProps, useAnimatedStyle } from 'react-native-reanimated';
import Svg, { ClipPath, Defs, Path, Rect } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

const ACCESSIBILITY_STEP_MS = 5000;
const PLAYED_CLIP_ID = 'played';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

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
              />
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

interface PlayedSpeedAreaProps {
  path: string;
  offsetMs: number;
  durationMs: number;
  playheadMs: SharedValue<number>;
  chartBar: string;
  accent: string;
}

const PlayedSpeedArea = memo(function PlayedSpeedArea({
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

interface ScrubTooltipProps {
  point: DriveReplayPoint;
  ratio: number;
  segmentFrame: LayoutRectangle;
}

function ScrubTooltip({ point, ratio, segmentFrame }: ScrubTooltipProps) {
  const [tooltipWidth, setTooltipWidth] = useState<number | null>(null);
  const anchorX = segmentFrame.x + ratio * segmentFrame.width;

  return (
    <View
      className="pointer-events-none absolute bottom-full z-10 mb-2 flex-col items-center rounded-xl bg-[var(--overlay)] px-2.5 py-1.5 shadow-[var(--overlay-shadow)]"
      onLayout={({ nativeEvent }) => setTooltipWidth(nativeEvent.layout.width)}
      style={{ left: anchorX - ratio * (tooltipWidth ?? 0), opacity: tooltipWidth === null ? 0 : 1 }}
    >
      <View className="flex-row items-baseline">
        <Text className="text-[13px] leading-normal font-semibold text-foreground tabular-nums">
          {Math.round(point.speedKph)}
        </Text>
        <Text className="ml-0.5 text-[11px] leading-normal font-normal text-[var(--muted)]">km/h</Text>
      </View>
      <Text className="text-[11px] leading-normal font-normal text-[var(--muted)] tabular-nums">
        {formatKstTime(point.t)}
      </Text>
    </View>
  );
}
