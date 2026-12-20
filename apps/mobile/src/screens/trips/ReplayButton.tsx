import { Button } from 'heroui-native';

import { PlayIcon } from '@/components/icons/PlayIcon';
import type { DailyTripRowProps } from '@/screens/trips/daily-trip-row-props';

export function ReplayButton({ trip, isSelected, onReplay }: DailyTripRowProps) {
  return (
    <Button
      accessibilityLabel={`${trip.date} 주행 재생`}
      accessibilityState={{ selected: isSelected }}
      className="size-11 shrink-0 rounded-full"
      isIconOnly
      onPress={() => onReplay(trip.date)}
      variant={isSelected ? 'primary' : 'tertiary'}
    >
      <PlayIcon
        className="size-3.5"
        colorClassName={isSelected ? 'accent-[var(--accent-foreground)]' : 'accent-[var(--foreground)]'}
        fill="currentColor"
      />
    </Button>
  );
}
