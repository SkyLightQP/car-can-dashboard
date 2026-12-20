import { Icon } from '@/components/Icon';
import { REPLAY_SPEEDS, type ReplaySpeed } from '@car-can-collector/domain/drive-replay';
import { Button, cn } from 'heroui-native';
import type { ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';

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
    <View className="flex-row flex-wrap items-center justify-between gap-3 border-b border-[var(--separator)] px-4 py-3.5">
      <View className="min-w-0 shrink flex-row items-center gap-2.5">
        {canPlay ? (
          <Button
            accessibilityLabel={isPlaying ? '일시정지' : '재생'}
            className="size-11 shrink-0 rounded-full"
            isIconOnly
            onPress={onTogglePlay}
            variant="primary"
          >
            {isPlaying ? (
              <Icon
                name="pause"
                className="size-4"
                colorClassName="accent-[var(--accent-foreground)]"
                strokeWidth={3}
              />
            ) : (
              <Icon
                name="play"
                className="size-4"
                colorClassName="accent-[var(--accent-foreground)]"
                fill="currentColor"
              />
            )}
          </Button>
        ) : null}
        <View className="min-w-0 shrink flex-col">
          <Text accessibilityRole="header" className="text-[15px] leading-normal font-semibold text-foreground">
            주행 재생
          </Text>
          <Text className="text-xs font-normal text-[var(--muted)] tabular-nums" numberOfLines={1}>
            {subtitle}
          </Text>
        </View>
      </View>
      <View className="flex-row items-center gap-2">
        {action}
        {canPlay ? (
          <View
            accessibilityLabel="재생 속도"
            className="flex-row gap-0.5 rounded-full bg-[var(--default)] p-[3px]"
            role="group"
          >
            {REPLAY_SPEEDS.map((value) => (
              <Pressable
                accessibilityRole="togglebutton"
                accessibilityState={{ checked: value === speed }}
                className={cn(
                  'min-h-9 min-w-10 items-center justify-center rounded-full',
                  value === speed && 'bg-[var(--surface)] shadow-[0_1px_2px_rgba(11,13,18,0.08)]'
                )}
                key={value}
                onPress={() => onSpeedChange(value)}
              >
                <Text
                  className={cn('text-xs font-semibold', value === speed ? 'text-foreground' : 'text-[var(--muted)]')}
                >
                  {value}x
                </Text>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}
