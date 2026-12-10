import type { ComponentType, SVGProps } from 'react';

import { CarIcon, GridIcon, RouteIcon, SlidersIcon, WrenchIcon } from '@/components/Icons';

interface NavItem {
  to: string;
  label: string;
  tabLabel: string;
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
}

export const navItems: NavItem[] = [
  { to: '/', label: '개요', tabLabel: '개요', Icon: GridIcon },
  { to: '/trips', label: '주행 기록', tabLabel: '주행', Icon: RouteIcon },
  { to: '/vehicle', label: '차량 상태', tabLabel: '차량', Icon: CarIcon },
  { to: '/maintenance', label: '정비', tabLabel: '정비', Icon: WrenchIcon },
  { to: '/settings', label: '설정', tabLabel: '설정', Icon: SlidersIcon },
];

export function navItemFor(pathname: string): NavItem | undefined {
  return navItems.find(({ to }) => (to === '/' ? pathname === '/' : pathname.startsWith(to)));
}
