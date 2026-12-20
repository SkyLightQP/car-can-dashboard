import type { IconName } from '@car-can-collector/icons';

interface NavItem {
  to: string;
  label: string;
  tabLabel: string;
  icon: IconName;
}

export const navItems: NavItem[] = [
  { to: '/', label: '개요', tabLabel: '개요', icon: 'grid' },
  { to: '/trips', label: '주행 기록', tabLabel: '주행', icon: 'route' },
  { to: '/vehicle', label: '차량 상태', tabLabel: '차량', icon: 'car' },
  { to: '/maintenance', label: '정비', tabLabel: '정비', icon: 'wrench' },
  { to: '/settings', label: '설정', tabLabel: '설정', icon: 'sliders' },
];

export function navItemFor(pathname: string): NavItem | undefined {
  return navItems.find(({ to }) => (to === '/' ? pathname === '/' : pathname.startsWith(to)));
}
