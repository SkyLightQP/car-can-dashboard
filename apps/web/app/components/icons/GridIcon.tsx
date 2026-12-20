import { iconBase, type IconProps } from '@/components/icons/icon-base';

export function GridIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <rect height="7" rx="2" width="7" x="3.5" y="3.5" />
      <rect height="7" rx="2" width="7" x="13.5" y="3.5" />
      <rect height="7" rx="2" width="7" x="3.5" y="13.5" />
      <rect height="7" rx="2" width="7" x="13.5" y="13.5" />
    </svg>
  );
}
