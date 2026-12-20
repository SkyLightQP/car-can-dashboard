import type { ComponentProps } from 'react';
import Svg from 'react-native-svg';
import { withUniwind } from 'uniwind';

export const UniwindSvg = withUniwind(Svg);

export type UniwindSvgProps = ComponentProps<typeof UniwindSvg>;
