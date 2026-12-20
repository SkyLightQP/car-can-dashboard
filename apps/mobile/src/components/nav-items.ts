import type { Href } from 'expo-router';
import type { ComponentType } from 'react';

import { CarIcon } from '@/components/icons/CarIcon';
import { GridIcon } from '@/components/icons/GridIcon';
import { RouteIcon } from '@/components/icons/RouteIcon';
import { SlidersIcon } from '@/components/icons/SlidersIcon';
import { WrenchIcon } from '@/components/icons/WrenchIcon';
import type { IconProps } from '@/components/icons/icon-base';

export interface NavItem {
  routeName: string;
  href: Href;
  label: string;
  tabLabel: string;
  Icon: ComponentType<IconProps>;
}

export const navItems: NavItem[] = [
  { routeName: 'index', href: '/', label: '개요', tabLabel: '개요', Icon: GridIcon },
  { routeName: 'trips', href: '/trips', label: '주행 기록', tabLabel: '주행', Icon: RouteIcon },
  { routeName: 'vehicle', href: '/vehicle', label: '차량 상태', tabLabel: '차량', Icon: CarIcon },
  { routeName: 'maintenance', href: '/maintenance', label: '정비', tabLabel: '정비', Icon: WrenchIcon },
  { routeName: 'settings', href: '/settings', label: '설정', tabLabel: '설정', Icon: SlidersIcon },
];

export function navItemFor(routeName: string): NavItem | undefined {
  return navItems.find((item) => item.routeName === routeName);
}
