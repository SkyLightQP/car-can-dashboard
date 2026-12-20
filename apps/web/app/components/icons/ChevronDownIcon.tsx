import { iconBase, type IconProps } from '@/components/icons/icon-base';

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}
