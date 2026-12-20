import { hasCriticalMaintenance } from '@car-can-collector/domain/maintenance';
import { useQuery } from '@tanstack/react-query';
import { BlurTargetView } from 'expo-blur';
import { TabList, Tabs, TabSlot, TabTrigger } from 'expo-router/ui';
import { type ComponentRef, useRef } from 'react';
import { View } from 'react-native';

import { useTRPC } from '@/api/collector-query';
import { navItems } from '@/components/nav-items';
import { TabBar } from '@/components/TabBar';
import { TabButton } from '@/components/TabButton';

export default function TabsLayout() {
  const trpc = useTRPC();
  const blurTarget = useRef<ComponentRef<typeof View>>(null);
  const { data: isMaintenanceCritical = false } = useQuery(
    trpc.maintenance.alerts.queryOptions(undefined, {
      trpc: { context: { skipBatch: true } },
      select: hasCriticalMaintenance,
    })
  );
  const alertedRouteName = isMaintenanceCritical ? 'maintenance' : null;

  return (
    <Tabs>
      <BlurTargetView ref={blurTarget} style={{ flex: 1 }}>
        <TabSlot />
      </BlurTargetView>
      <View className="pt-safe pointer-events-none absolute top-0 right-0 left-0 bg-background" />
      <TabList asChild>
        <TabBar blurTarget={blurTarget}>
          {navItems.map((item) => (
            <TabTrigger asChild href={item.href} key={item.routeName} name={item.routeName}>
              <TabButton isAlerted={item.routeName === alertedRouteName} item={item} />
            </TabTrigger>
          ))}
        </TabBar>
      </TabList>
    </Tabs>
  );
}
