import type { TireReading } from '@car-can-collector/domain/types/dashboard';
import { View } from 'react-native';

import { CarTopView } from '@/screens/overview/CarTopView';
import { TireValue } from '@/screens/overview/TireValue';

export function TirePressureDiagram({ readings }: { readings: TireReading[] }) {
  const leftSide = readings.filter(({ position }) => position.endsWith('Left'));
  const rightSide = readings.filter(({ position }) => position.endsWith('Right'));

  return (
    <View className="flex-row items-center gap-2.5">
      <View className="min-w-0 flex-1 flex-col gap-[52px]">
        {leftSide.map((reading) => (
          <TireValue isRightAligned key={reading.position} reading={reading} />
        ))}
      </View>
      <CarTopView readings={readings} />
      <View className="min-w-0 flex-1 flex-col gap-[52px]">
        {rightSide.map((reading) => (
          <TireValue isRightAligned={false} key={reading.position} reading={reading} />
        ))}
      </View>
    </View>
  );
}
