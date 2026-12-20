import type { ComponentProps } from 'react';
import Svg from 'react-native-svg';
import { withUniwind } from 'uniwind';

export const UniwindSvg = withUniwind(Svg);

export type IconProps = ComponentProps<typeof UniwindSvg>;

export const iconBase = {
  'aria-hidden': true,
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeWidth: 1.75,
  viewBox: '0 0 24 24',
} as const;
