import type { SVGProps } from 'react';

import { iconBase, type IconName, iconShapes } from '@car-can-collector/icons';

interface IconProps extends SVGProps<SVGSVGElement> {
  name: IconName;
}

export function Icon({ name, ...props }: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      {iconShapes[name].map(({ type: Shape, ...attributes }, index) => (
        <Shape key={index} {...attributes} />
      ))}
    </svg>
  );
}
