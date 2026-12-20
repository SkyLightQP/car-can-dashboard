import { Circle, Path } from 'react-native-svg';

import { UniwindSvg, type IconProps, iconBase } from '@/components/icons/icon-base';

export function RouteIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Circle cx="6" cy="19" r="2" />
      <Circle cx="18" cy="5" r="2" />
      <Path d="M8 19h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6" />
    </UniwindSvg>
  );
}
