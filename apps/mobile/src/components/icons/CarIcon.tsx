import { Path } from 'react-native-svg';

import { UniwindSvg, type IconProps, iconBase } from '@/components/icons/icon-base';

export function CarIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13" />
      <Path d="M3 13h18v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <Path d="M6.5 17v1.5M17.5 17v1.5" />
    </UniwindSvg>
  );
}
