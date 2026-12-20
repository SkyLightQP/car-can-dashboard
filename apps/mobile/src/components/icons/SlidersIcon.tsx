import { Circle, Path } from 'react-native-svg';

import { UniwindSvg, type IconProps, iconBase } from '@/components/icons/icon-base';

export function SlidersIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1" />
      <Circle cx="15" cy="7" r="2" />
      <Circle cx="9" cy="12" r="2" />
      <Circle cx="17" cy="17" r="2" />
    </UniwindSvg>
  );
}
