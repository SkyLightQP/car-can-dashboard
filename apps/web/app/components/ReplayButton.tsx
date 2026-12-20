import { Button } from '@heroui/react';

import { PlayIcon } from '@/components/icons/PlayIcon';
import { cn } from '@/libs/utils';
import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';

interface ReplayButtonProps {
  trip: DailyTrip;
  isSelected: boolean;
  className: string;
  onReplay: (date: string) => void;
}

export function ReplayButton({ trip, isSelected, className, onReplay }: ReplayButtonProps) {
  return (
    <Button
      aria-label={`${trip.date} 주행 재생`}
      aria-pressed={isSelected}
      className={cn('shrink-0 rounded-full', className)}
      isIconOnly
      onPress={() => onReplay(trip.date)}
      variant={isSelected ? 'primary' : 'tertiary'}
    >
      <PlayIcon className="size-3.5" fill="currentColor" />
    </Button>
  );
}
