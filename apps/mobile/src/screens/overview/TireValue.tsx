import type { TireReading } from '@car-can-collector/domain/types/dashboard';
import { cn } from 'heroui-native';
import { Text, View } from 'react-native';

import { TireStatusText } from '@/components/TireStatusText';

export function TireValue({ reading, isRightAligned }: { reading: TireReading; isRightAligned: boolean }) {
  return (
    <View className="flex-col">
      <Text
        className={cn('text-[11px] leading-normal font-normal text-[var(--muted)]', isRightAligned && 'text-right')}
      >
        {reading.label}
        <TireStatusText status={reading.status} />
      </Text>
      <Text className={cn('text-xl font-semibold text-foreground tabular-nums', isRightAligned && 'text-right')}>
        {reading.pressurePsi === null ? '-' : reading.pressurePsi.toFixed(1)}
        <Text className="text-[11px] font-normal text-[var(--muted)]"> psi</Text>
      </Text>
    </View>
  );
}
