import type { IconName } from '@car-can-collector/icons';
import type { Href } from 'expo-router';

export interface NavItem {
  routeName: string;
  href: Href;
  label: string;
  tabLabel: string;
  icon: IconName;
}

export const navItems: NavItem[] = [
  { routeName: 'index', href: '/', label: '개요', tabLabel: '개요', icon: 'grid' },
  { routeName: 'trips', href: '/trips', label: '주행 기록', tabLabel: '주행', icon: 'route' },
  { routeName: 'vehicle', href: '/vehicle', label: '차량 상태', tabLabel: '차량', icon: 'car' },
  { routeName: 'maintenance', href: '/maintenance', label: '정비', tabLabel: '정비', icon: 'wrench' },
  { routeName: 'settings', href: '/settings', label: '설정', tabLabel: '설정', icon: 'sliders' },
];

export function navItemFor(routeName: string): NavItem | undefined {
  return navItems.find((item) => item.routeName === routeName);
}
