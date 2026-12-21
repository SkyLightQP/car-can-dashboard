import { Suspense } from 'react';
import { Await, Outlet, type ShouldRevalidateFunctionArgs, useLocation } from 'react-router';

import { LogoutButton } from '@/components/LogoutButton';
import { navItemFor } from '@/components/nav-items';
import { SidebarNav } from '@/components/SidebarNav';
import { TabBar } from '@/components/TabBar';
import { ThemeToggle } from '@/components/ThemeToggle';
import { requireCollectorSession } from '@/libs/auth.server';
import { collectorContext } from '@/libs/collector-client.server';
import { hasCriticalMaintenance } from '@car-can-collector/domain/maintenance';
import { vehicleProfileOf } from '@car-can-collector/domain/vehicle-profile';

import type { Route } from './+types/dashboard-layout';

export const middleware: Route.MiddlewareFunction[] = [requireCollectorSession];

export async function loader({ context }: Route.LoaderArgs) {
  const collector = context.get(collectorContext);
  const isMaintenanceCritical = collector.maintenance.alerts
    .query(undefined, { context: { skipBatch: true } })
    .then(hasCriticalMaintenance)
    .catch(() => false);
  const vehicleSettings = await collector.settings.vehicle.get.query().catch(() => ({ model: '', plateNumber: '' }));

  return { vehicleProfile: vehicleProfileOf(vehicleSettings), hasCriticalMaintenance: isMaintenanceCritical };
}

export function shouldRevalidate({ formMethod, defaultShouldRevalidate }: ShouldRevalidateFunctionArgs) {
  return formMethod !== undefined && defaultShouldRevalidate;
}

export default function DashboardLayout({ loaderData }: Route.ComponentProps) {
  const { vehicleProfile, hasCriticalMaintenance } = loaderData;
  const { pathname } = useLocation();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1440px] gap-6 lg:p-6">
      <aside className="sticky top-6 hidden w-[200px] shrink-0 flex-col gap-5 self-start rounded-2xl bg-[var(--surface)] px-3 py-4 lg:flex">
        <div className="flex flex-col gap-0.5 px-2 py-1">
          <span className="text-lg font-bold tracking-tight">{vehicleProfile.plateNumber}</span>
          <span className="text-xs text-[var(--muted)]">{vehicleProfile.model}</span>
        </div>
        <SidebarNav />
        <div className="flex flex-col gap-0.5 border-t border-[var(--separator)] pt-3">
          <ThemeToggle variant="nav" />
          <LogoutButton variant="nav" />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-end justify-between gap-3 pt-6 pr-[calc(20px+env(safe-area-inset-right))] pb-3 pl-[calc(20px+env(safe-area-inset-left))] lg:hidden">
          <div className="flex min-w-0 flex-col">
            <span className="text-xs text-[var(--muted)]">{vehicleProfile.model}</span>
            <h1 className="truncate text-[22px] font-bold tracking-tight">{navItemFor(pathname)?.label}</h1>
          </div>
          <span className="shrink-0 pb-1 text-xs font-semibold text-[var(--muted)]">{vehicleProfile.plateNumber}</span>
        </header>

        <main className="min-w-0 flex-1 pt-1 pr-[calc(16px+env(safe-area-inset-right))] pb-[calc(120px+env(safe-area-inset-bottom))] pl-[calc(16px+env(safe-area-inset-left))] lg:p-0">
          <Outlet />
        </main>
      </div>

      <Suspense fallback={<TabBar alertedPath={null} />}>
        <Await resolve={hasCriticalMaintenance}>
          {(isCritical) => <TabBar alertedPath={isCritical ? '/maintenance' : null} />}
        </Await>
      </Suspense>
    </div>
  );
}
