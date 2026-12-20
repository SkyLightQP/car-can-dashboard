import { Rect } from 'react-native-svg';

import { UniwindSvg, type IconProps, iconBase } from '@/components/icons/icon-base';

export function GridIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Rect height="7" rx="2" width="7" x="3.5" y="3.5" />
      <Rect height="7" rx="2" width="7" x="13.5" y="3.5" />
      <Rect height="7" rx="2" width="7" x="3.5" y="13.5" />
      <Rect height="7" rx="2" width="7" x="13.5" y="13.5" />
    </UniwindSvg>
  );
}
