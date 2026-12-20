import { Circle, Path } from 'react-native-svg';

import { UniwindSvg, type IconProps, iconBase } from '@/components/icons/icon-base';

export function SunIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Circle cx="12" cy="12" r="4" />
      <Path d="M12 3v2M12 19v2M5.6 5.6L7 7M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4L7 17M17 7l1.4-1.4" />
    </UniwindSvg>
  );
}
