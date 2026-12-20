import { iconBase, type IconProps } from '@/components/icons/icon-base';

export function TrashIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
    </svg>
  );
}
