import { Button } from '@heroui/react';

import { DataLoadError } from '@/components/DataLoadError';
import { MaintenanceAlertCards } from '@/components/MaintenanceAlertCards';
import { MaintenanceRecordList } from '@/components/MaintenanceRecordList';
import { MaintenanceRecordModal } from '@/components/MaintenanceRecordModal';
import { PageHeader } from '@/components/PageHeader';
import { collectorContext } from '@/libs/collector-client.server';
import { type MaintenanceIntent, toMaintenanceAlerts } from '@car-can-collector/domain/maintenance';
import { runMaintenanceIntent } from '@/libs/maintenance-actions.server';

import type { Route } from './+types/maintenance';

export function meta(_: Route.MetaArgs) {
  return [{ title: '정비 | 차량 대시보드' }];
}

export async function loader({ context }: Route.LoaderArgs) {
  const collector = context.get(collectorContext);
  const [alerts, records] = await Promise.all([
    collector.maintenance.alerts.query(),
    collector.maintenance.records.list.query(),
  ]);

  return {
    currentOdometerKm: alerts.currentOdometerKm,
    alerts: toMaintenanceAlerts(alerts),
    records,
  };
}

export async function action({ request, context }: Route.ActionArgs) {
  const payload = (await request.json()) as MaintenanceIntent;
  return runMaintenanceIntent(context.get(collectorContext), payload);
}

export function ErrorBoundary() {
  return <DataLoadError title="정비" />;
}

export default function Maintenance({ loaderData }: Route.ComponentProps) {
  const { currentOdometerKm, alerts, records } = loaderData;

  return (
    <div className="flex flex-col gap-3 lg:gap-5">
      <PageHeader
        actions={
          <MaintenanceRecordModal
            defaultOdometerKm={currentOdometerKm}
            trigger={
              <Button className="h-11 px-[18px] max-lg:h-12 max-lg:w-full" variant="primary">
                정비 기록 추가
              </Button>
            }
          />
        }
        title="정비"
      />

      <MaintenanceAlertCards alerts={alerts} />

      <MaintenanceRecordList defaultOdometerKm={currentOdometerKm} records={records} />
    </div>
  );
}
