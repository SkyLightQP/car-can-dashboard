import { Path } from 'react-native-svg';

import { UniwindSvg, type IconProps, iconBase } from '@/components/icons/icon-base';

export function PlayIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M7 5l12 7-12 7z" />
    </UniwindSvg>
  );
}
