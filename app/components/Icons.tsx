import type { SVGProps } from 'react';

type IconProps = SVGProps<SVGSVGElement>;

const iconBase = {
  'aria-hidden': true,
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeWidth: 1.75,
  viewBox: '0 0 24 24',
} as const;

export function GaugeIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M12 14l3.5-4" />
      <path d="M20.5 16a9 9 0 1 0-17 0" />
    </svg>
  );
}

export function CarIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13" />
      <path d="M3 13h18v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <path d="M6.5 17v1.5M17.5 17v1.5" />
    </svg>
  );
}

export function RouteIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <circle cx="6" cy="19" r="2" />
      <circle cx="18" cy="5" r="2" />
      <path d="M8 19h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6" />
    </svg>
  );
}

export function WrenchIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z" />
    </svg>
  );
}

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

export function SunIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M5.6 5.6L7 7M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4L7 17M17 7l1.4-1.4" />
    </svg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function AlertIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}

export function BatteryIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <rect height="10" rx="2" width="16" x="2" y="7" />
      <path d="M22 11v2" />
      <path d="M6 11v2M10 11v2" />
    </svg>
  );
}

export function TrendUpIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M7 17L17 7" />
      <path d="M9 7h8v8" />
    </svg>
  );
}

export function TrendDownIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M7 7l10 10" />
      <path d="M17 9v8H9" />
    </svg>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.5-3.5" />
    </svg>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <rect height="16" rx="3" width="18" x="3" y="5" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </svg>
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M12 3l1.9 5.4L19.5 10l-5.6 1.6L12 17l-1.9-5.4L4.5 10l5.6-1.6z" />
    </svg>
  );
}

export function LogoutIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
      <path d="M9 16l-4-4 4-4" />
      <path d="M5 12h11" />
    </svg>
  );
}

export function ArrowRightIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M7 5l12 7-12 7z" />
    </svg>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M8 5v14" />
      <path d="M16 5v14" />
    </svg>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M4 20h4L19 9l-4-4L4 16z" />
    </svg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
    </svg>
  );
}

export function SlidersIcon(props: IconProps) {
  return (
    <svg {...iconBase} {...props}>
      <path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="17" cy="17" r="2" />
    </svg>
  );
}
