import { iconBase, type IconProps } from '@/components/icons/icon-base';

export function PlayIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M7 5l12 7-12 7z" />
    </svg>
  );
}
