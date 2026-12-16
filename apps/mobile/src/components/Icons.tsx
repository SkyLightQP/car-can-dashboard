import type { ComponentProps } from 'react';
import Svg, { Circle, Path } from 'react-native-svg';
import { withUniwind } from 'uniwind';

const UniwindSvg = withUniwind(Svg);

type IconProps = ComponentProps<typeof UniwindSvg>;

const iconBase = {
  'aria-hidden': true,
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeWidth: 1.75,
  viewBox: '0 0 24 24',
} as const;

export function SunIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Circle cx="12" cy="12" r="4" />
      <Path d="M12 3v2M12 19v2M5.6 5.6L7 7M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4L7 17M17 7l1.4-1.4" />
    </UniwindSvg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </UniwindSvg>
  );
}
