import { iconBase, type IconProps } from '@/components/icons/icon-base';

export function PauseIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M8 5v14" />
      <path d="M16 5v14" />
    </svg>
  );
}
