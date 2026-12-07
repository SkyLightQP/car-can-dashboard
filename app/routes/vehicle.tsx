import { BatteryGauge } from '@/components/BatteryGauge';
import { ChartCard } from '@/components/ChartCard';
import { BatteryTrendChart } from '@/components/charts/BatteryTrendChart';
import { DataLoadError } from '@/components/DataLoadError';
import { PageHeader } from '@/components/PageHeader';
import { TireDeviationCard } from '@/components/TireDeviationCard';
import { collectorContext } from '@/libs/collector-client.server';
import { formatKstShortDateTime } from '@/libs/datetime';
import { toBatteryHistoryPoints, toBatteryReading, toTireReadings } from '@/libs/vehicle-readings';
import { readRecommendedTirePsi } from '@/libs/vehicle-profile.server';

import type { Route } from './+types/vehicle';

const BATTERY_HISTORY_DAYS = 7;

export function meta(_: Route.MetaArgs) {
  return [{ title: '차량 상태 | 차량 대시보드' }];
}

export async function loader({ context }: Route.LoaderArgs) {
  const collector = context.get(collectorContext);
  const [status, batteryHistory] = await Promise.all([
    collector.vehicle.status.query(),
    collector.vehicle.batteryHistory.query({ days: BATTERY_HISTORY_DAYS }),
  ]);

  return {
    measuredAt: status?.measuredAt ?? null,
    tireReadings: toTireReadings(status, readRecommendedTirePsi()),
    batteryReading: toBatteryReading(status),
    batteryHistory: toBatteryHistoryPoints(batteryHistory),
  };
}

export function ErrorBoundary() {
  return <DataLoadError title="차량 상태" />;
}

export default function Vehicle({ loaderData }: Route.ComponentProps) {
  const { measuredAt, tireReadings, batteryReading, batteryHistory } = loaderData;
  const receivedVoltages = batteryHistory.flatMap((point) => (point.voltage === null ? [] : [point.voltage]));
  const averageVoltage = receivedVoltages.length
    ? (receivedVoltages.reduce((sum, voltage) => sum + voltage, 0) / receivedVoltages.length).toFixed(2)
    : '-';

  return (
    <div className="flex flex-col gap-3 lg:gap-5">
      <PageHeader
        eyebrow={measuredAt ? `${formatKstShortDateTime(measuredAt)} 측정` : '수신 기록 없음'}
        title="차량 상태"
      />

      <div className="grid grid-cols-2 gap-2.5 lg:gap-3 xl:grid-cols-4">
        {tireReadings.map((tire) => (
          <TireDeviationCard key={tire.position} tire={tire} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <BatteryGauge reading={batteryReading} />
        <ChartCard caption={`최근 ${BATTERY_HISTORY_DAYS}일 평균`} title="전압 추이" unit="V" value={averageVoltage}>
          <BatteryTrendChart data={batteryHistory} />
        </ChartCard>
      </div>
    </div>
  );
}
