import { Path } from 'react-native-svg';

import { UniwindSvg, type IconProps, iconBase } from '@/components/icons/icon-base';

export function TrashIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
    </UniwindSvg>
  );
}
