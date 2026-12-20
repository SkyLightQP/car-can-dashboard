import { iconBase, type IconName, iconShapes } from '@car-can-collector/icons';
import { Circle, Path, Rect } from 'react-native-svg';

import { UniwindSvg, type UniwindSvgProps } from '@/components/uniwind-svg';

const shapeComponents = { path: Path, circle: Circle, rect: Rect };

type IconProps = UniwindSvgProps & { name: IconName };

export function Icon({ name, ...props }: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      {iconShapes[name].map(({ type, ...attributes }, index) => {
        const Shape = shapeComponents[type];
        return <Shape key={index} {...attributes} />;
      })}
    </UniwindSvg>
  );
}
