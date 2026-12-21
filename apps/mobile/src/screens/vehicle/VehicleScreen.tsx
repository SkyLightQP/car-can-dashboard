import {
  averageBatteryVoltage,
  BATTERY_HISTORY_DAYS,
  toBatteryHistoryPoints,
  toBatteryReading,
  toTireReadings,
} from '@car-can-collector/domain/vehicle-readings';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { View } from 'react-native';

import { useTRPC } from '@/api/collector-query';
import { ChartCard } from '@/components/ChartCard';
import { DataLoadError } from '@/components/DataLoadError';
import { TabScreen } from '@/components/TabScreen';
import { BatteryGauge } from '@/screens/vehicle/BatteryGauge';
import { BatteryTrendChart } from '@/screens/vehicle/BatteryTrendChart';
import { TireDeviationCard } from '@/screens/vehicle/TireDeviationCard';
import { VehicleSkeleton } from '@/screens/vehicle/VehicleSkeleton';

export function VehicleScreen() {
  const trpc = useTRPC();
  const isFocused = useIsFocused();
  const statusQuery = useQuery(trpc.vehicle.status.queryOptions(undefined, { enabled: isFocused }));
  const historyQuery = useQuery(
    trpc.vehicle.batteryHistory.queryOptions({ days: BATTERY_HISTORY_DAYS }, { enabled: isFocused })
  );
  const settingsQuery = useQuery(trpc.settings.vehicle.get.queryOptions(undefined, { enabled: isFocused }));

  if (statusQuery.isError || historyQuery.isError || settingsQuery.isError) {
    return (
      <TabScreen>
        <DataLoadError />
      </TabScreen>
    );
  }
  if (statusQuery.isPending || historyQuery.isPending || settingsQuery.isPending) {
    return (
      <TabScreen>
        <VehicleSkeleton />
      </TabScreen>
    );
  }

  const tireReadings = toTireReadings(statusQuery.data, settingsQuery.data.recommendedTirePsi);
  const batteryReading = toBatteryReading(statusQuery.data);
  const batteryHistory = toBatteryHistoryPoints(historyQuery.data);
  const averageVoltage = averageBatteryVoltage(batteryHistory);

  return (
    <TabScreen>
      <View className="flex flex-col gap-3">
        <View className="flex-row flex-wrap gap-2.5">
          {tireReadings.map((tire) => (
            <TireDeviationCard key={tire.position} tire={tire} />
          ))}
        </View>

        <View className="flex-col gap-3">
          <BatteryGauge reading={batteryReading} />
          <ChartCard
            caption={`최근 ${BATTERY_HISTORY_DAYS}일 평균`}
            title="전압 추이"
            unit="V"
            value={averageVoltage === null ? '-' : averageVoltage.toFixed(2)}
          >
            <BatteryTrendChart data={batteryHistory} />
          </ChartCard>
        </View>
      </View>
    </TabScreen>
  );
}
