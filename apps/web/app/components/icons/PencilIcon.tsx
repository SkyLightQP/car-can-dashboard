import { iconBase, type IconProps } from '@/components/icons/icon-base';

export function PencilIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
    </svg>
  );
}
