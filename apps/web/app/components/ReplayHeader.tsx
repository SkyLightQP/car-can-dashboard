import { Button } from '@heroui/react';
import type { ReactNode } from 'react';

import { PauseIcon } from '@/components/icons/PauseIcon';
import { PlayIcon } from '@/components/icons/PlayIcon';
import { REPLAY_SPEEDS, type ReplaySpeed } from '@car-can-collector/domain/drive-replay';
import { cn } from '@/libs/utils';

interface ReplayHeaderProps {
  subtitle: string;
  canPlay: boolean;
  isPlaying: boolean;
  speed: ReplaySpeed;
  action?: ReactNode;
  onTogglePlay: () => void;
  onSpeedChange: (speed: ReplaySpeed) => void;
}

export function ReplayHeader({
  subtitle,
  canPlay,
  isPlaying,
  speed,
  action,
  onTogglePlay,
  onSpeedChange,
}: ReplayHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--separator)] px-4 py-3.5 sm:px-5 sm:py-4">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        {canPlay ? (
          <Button
            aria-label={isPlaying ? '일시정지' : '재생'}
            className="size-11 shrink-0 rounded-full sm:size-12"
            isIconOnly
            onPress={onTogglePlay}
            variant="primary"
          >
            {isPlaying ? (
              <PauseIcon className="size-4 sm:size-[18px]" strokeWidth={3} />
            ) : (
              <PlayIcon className="size-4 sm:size-[18px]" fill="currentColor" />
            )}
          </Button>
        ) : null}
        <div className="flex min-w-0 flex-col">
          <h2 className="text-[15px] font-semibold">주행 재생</h2>
          <span className="truncate text-xs text-[var(--muted)] tabular-nums sm:text-[13px]">{subtitle}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {action}
        {canPlay ? (
          <div
            aria-label="재생 속도"
            className="flex gap-0.5 rounded-full bg-[var(--default)] p-[3px] sm:p-1"
            role="group"
          >
            {REPLAY_SPEEDS.map((value) => (
              <button
                aria-pressed={value === speed}
                className={cn(
                  'min-h-9 min-w-10 rounded-full text-xs font-semibold transition-colors sm:min-w-12 sm:text-[13px]',
                  value === speed
                    ? 'bg-[var(--surface)] text-[var(--foreground)] shadow-[0_1px_2px_rgba(11,13,18,0.08)]'
                    : 'text-[var(--muted)] hover:text-[var(--foreground)]'
                )}
                key={value}
                onClick={() => onSpeedChange(value)}
                type="button"
              >
                {value}x
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
