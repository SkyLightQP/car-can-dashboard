import { iconBase, type IconProps } from '@/components/icons/icon-base';

export function CarIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13" />
      <path d="M3 13h18v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <path d="M6.5 17v1.5M17.5 17v1.5" />
    </svg>
  );
}
