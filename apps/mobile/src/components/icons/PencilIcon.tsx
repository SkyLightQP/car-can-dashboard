import { Path } from 'react-native-svg';

import { UniwindSvg, type IconProps, iconBase } from '@/components/icons/icon-base';

export function PencilIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M4 20h4L19 9l-4-4L4 16z" />
    </UniwindSvg>
  );
}
