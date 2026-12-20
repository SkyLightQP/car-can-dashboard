import type { DailyTrip } from '@car-can-collector/domain/types/dashboard';

export interface DailyTripRowProps {
  trip: DailyTrip;
  isSelected: boolean;
  onReplay: (date: string) => void;
}
