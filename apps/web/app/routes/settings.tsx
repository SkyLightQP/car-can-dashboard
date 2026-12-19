import { Card } from '@heroui/react';

import { ApiKeySettings } from '@/components/ApiKeySettings';
import { DataLoadError } from '@/components/DataLoadError';
import { LogoutButton } from '@/components/LogoutButton';
import { MaintenanceScheduleSettings } from '@/components/MaintenanceScheduleSettings';
import { OAuthConnectionSettings } from '@/components/OAuthConnectionSettings';
import { PageHeader } from '@/components/PageHeader';
import { ThemeToggle } from '@/components/ThemeToggle';
import { type ApiKeyIntent, isApiKeyIntent } from '@car-can-collector/domain/api-key';
import { runApiKeyIntent } from '@/libs/api-key-actions.server';
import { collectorContext } from '@/libs/collector-client.server';
import { type MaintenanceIntent, sortByMaintenanceType } from '@car-can-collector/domain/maintenance';
import { runMaintenanceIntent } from '@/libs/maintenance-actions.server';
import { isOAuthConnectionIntent, type OAuthConnectionIntent } from '@car-can-collector/domain/oauth-connection';
import { runOAuthConnectionIntent } from '@/libs/oauth-connection-actions.server';

import type { Route } from './+types/settings';

export function meta(_: Route.MetaArgs) {
  return [{ title: '설정 | 차량 대시보드' }];
}

export async function loader({ context }: Route.LoaderArgs) {
  const collector = context.get(collectorContext);
  const [schedules, apiKeys, oauthConnections] = await Promise.all([
    collector.maintenance.schedules.list.query(),
    collector.apiKeys.list.query(),
    collector.oauthConnections.list.query(),
  ]);
  return { schedules: sortByMaintenanceType(schedules), apiKeys, oauthConnections };
}

export async function action({ request, context }: Route.ActionArgs) {
  const payload = (await request.json()) as MaintenanceIntent | ApiKeyIntent | OAuthConnectionIntent;
  const collector = context.get(collectorContext);
  if (isApiKeyIntent(payload)) return runApiKeyIntent(collector, payload);
  if (isOAuthConnectionIntent(payload)) return runOAuthConnectionIntent(collector, payload);
  return runMaintenanceIntent(collector, payload);
}

export function ErrorBoundary() {
  return <DataLoadError title="설정" />;
}

export default function Settings({ loaderData }: Route.ComponentProps) {
  return (
    <div className="flex flex-col gap-3 lg:gap-5">
      <PageHeader title="설정" />

      <MaintenanceScheduleSettings schedules={loaderData.schedules} />

      <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2">
        <ApiKeySettings apiKeys={loaderData.apiKeys} />
        <OAuthConnectionSettings connections={loaderData.oauthConnections} />
      </div>

      <Card className="gap-0 divide-y divide-[var(--separator)] p-0 lg:hidden">
        <ThemeToggle variant="row" />
        <LogoutButton variant="row" />
      </Card>
    </div>
  );
}
