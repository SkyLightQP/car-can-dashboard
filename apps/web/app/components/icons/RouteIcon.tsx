import { iconBase, type IconProps } from '@/components/icons/icon-base';

export function RouteIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="5" r="2" />
      <path d="M8 19h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6" />
    </svg>
  );
}
