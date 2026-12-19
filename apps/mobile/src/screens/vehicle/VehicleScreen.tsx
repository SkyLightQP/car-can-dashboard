import {
  averageBatteryVoltage,
  BATTERY_HISTORY_DAYS,
  toBatteryHistoryPoints,
  toBatteryReading,
  toTireReadings,
} from '@car-can-collector/domain/vehicle-readings';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from 'expo-router';
import { Card, Skeleton } from 'heroui-native';
import { View } from 'react-native';

import { useTRPC } from '@/api/collector-query';
import { CardHeading } from '@/components/CardHeading';
import { ChartCard } from '@/components/ChartCard';
import { DataLoadError } from '@/components/DataLoadError';
import { TabScreen } from '@/components/TabScreen';
import { env } from '@/env';
import { BatteryGauge } from '@/screens/vehicle/BatteryGauge';
import { BatteryTrendChart } from '@/screens/vehicle/BatteryTrendChart';
import { TireDeviationCard } from '@/screens/vehicle/TireDeviationCard';

export function VehicleScreen() {
  const trpc = useTRPC();
  const isFocused = useIsFocused();
  const statusQuery = useQuery(trpc.vehicle.status.queryOptions(undefined, { enabled: isFocused }));
  const historyQuery = useQuery(
    trpc.vehicle.batteryHistory.queryOptions({ days: BATTERY_HISTORY_DAYS }, { enabled: isFocused })
  );

  if (statusQuery.isError || historyQuery.isError) {
    return (
      <TabScreen>
        <DataLoadError />
      </TabScreen>
    );
  }
  if (statusQuery.isPending || historyQuery.isPending) {
    return (
      <TabScreen>
        <VehicleSkeleton />
      </TabScreen>
    );
  }

  const tireReadings = toTireReadings(statusQuery.data, env.recommendedTirePsi);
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

const SKELETON_TIRE_CARDS = 4;

function VehicleSkeleton() {
  return (
    <View
      accessibilityLabel="차량 상태 불러오는 중"
      accessibilityState={{ busy: true }}
      className="flex flex-col gap-3"
    >
      <View className="flex-row flex-wrap gap-2.5">
        {Array.from({ length: SKELETON_TIRE_CARDS }, (_, card) => (
          <Card className="grow basis-[40%] gap-2 rounded-2xl p-4" key={card}>
            <Skeleton className="h-4 w-16 rounded-md" />
            <Skeleton className="h-8 w-20 rounded-md" />
            <Skeleton className="my-1 h-1.5 w-full rounded-full" />
            <Skeleton className="h-4 w-full rounded-md" />
          </Card>
        ))}
      </View>
      <Card className="gap-3.5 rounded-2xl p-4">
        <CardHeading title="배터리" />
        <Skeleton className="h-10 w-28 rounded-md" />
        <Skeleton className="h-2.5 w-full rounded-full" />
        <Skeleton className="h-4 w-full rounded-md" />
      </Card>
      <Card className="gap-3 rounded-2xl p-4">
        <CardHeading
          aside={<Skeleton className="h-6 w-20 rounded-md" />}
          caption={`최근 ${BATTERY_HISTORY_DAYS}일 평균`}
          title="전압 추이"
        />
        <Skeleton className="h-[150px] w-full rounded-xl" />
      </Card>
    </View>
  );
}
