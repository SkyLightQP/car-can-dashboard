import { vehicleProfileOf } from '@car-can-collector/domain/vehicle-profile';
import { useQuery } from '@tanstack/react-query';
import { useRoute } from 'expo-router';
import type { ComponentRef, ReactNode, Ref } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { useTRPC } from '@/api/collector-query';
import { navItemFor } from '@/components/nav-items';

interface TabScreenProps {
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
  children: ReactNode;
}

export function TabScreen({ scrollRef, children }: TabScreenProps) {
  const route = useRoute();
  const trpc = useTRPC();
  const { data: vehicleProfile } = useQuery(
    trpc.settings.vehicle.get.queryOptions(undefined, { select: vehicleProfileOf })
  );

  return (
    <ScrollView className="flex-1 bg-background" keyboardShouldPersistTaps="handled" ref={scrollRef}>
      <View className="flex-row items-end justify-between gap-3 pt-[calc(24px+env(safe-area-inset-top))] pr-[calc(20px+env(safe-area-inset-right))] pb-3 pl-[calc(20px+env(safe-area-inset-left))]">
        <View className="min-w-0 shrink flex-col">
          <Text className="min-h-4 text-xs font-normal text-[var(--muted)]">{vehicleProfile?.model}</Text>
          <Text
            accessibilityRole="header"
            className="text-[22px] leading-normal font-bold tracking-[-0.55px] text-foreground"
            numberOfLines={1}
          >
            {navItemFor(route.name)?.label}
          </Text>
        </View>
        <Text className="shrink-0 pb-1 text-xs font-semibold text-[var(--muted)]">{vehicleProfile?.plateNumber}</Text>
      </View>
      <View className="min-w-0 pt-1 pr-[calc(16px+env(safe-area-inset-right))] pb-[calc(120px+env(safe-area-inset-bottom))] pl-[calc(16px+env(safe-area-inset-left))]">
        {children}
      </View>
    </ScrollView>
  );
}
