import type { ComponentProps } from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { withUniwind } from 'uniwind';

const UniwindSvg = withUniwind(Svg);

export type IconProps = ComponentProps<typeof UniwindSvg>;

const iconBase = {
  'aria-hidden': true,
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  strokeWidth: 1.75,
  viewBox: '0 0 24 24',
} as const;

export function CarIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13" />
      <Path d="M3 13h18v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <Path d="M6.5 17v1.5M17.5 17v1.5" />
    </UniwindSvg>
  );
}

export function RouteIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Circle cx="6" cy="19" r="2" />
      <Circle cx="18" cy="5" r="2" />
      <Path d="M8 19h6a4 4 0 0 0 0-8h-4a4 4 0 0 1 0-8h6" />
    </UniwindSvg>
  );
}

export function WrenchIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94z" />
    </UniwindSvg>
  );
}

export function GridIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Rect height="7" rx="2" width="7" x="3.5" y="3.5" />
      <Rect height="7" rx="2" width="7" x="13.5" y="3.5" />
      <Rect height="7" rx="2" width="7" x="3.5" y="13.5" />
      <Rect height="7" rx="2" width="7" x="13.5" y="13.5" />
    </UniwindSvg>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Circle cx="12" cy="12" r="4" />
      <Path d="M12 3v2M12 19v2M5.6 5.6L7 7M17 17l1.4 1.4M3 12h2M19 12h2M5.6 18.4L7 17M17 7l1.4-1.4" />
    </UniwindSvg>
  );
}

export function MoonIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </UniwindSvg>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M6 9l6 6 6-6" />
    </UniwindSvg>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M7 5l12 7-12 7z" />
    </UniwindSvg>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M8 5v14" />
      <Path d="M16 5v14" />
    </UniwindSvg>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M4 20h4L19 9l-4-4L4 16z" />
    </UniwindSvg>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13" />
    </UniwindSvg>
  );
}

export function DangerIcon(props: IconProps) {
  return (
    <UniwindSvg aria-hidden fill="none" viewBox="0 0 16 16" {...props}>
      <Path
        clipRule="evenodd"
        d="M8 13.5a5.5 5.5 0 1 0 0-11a5.5 5.5 0 0 0 0 11M8 15A7 7 0 1 0 8 1a7 7 0 0 0 0 14m1-4.5a1 1 0 1 1-2 0a1 1 0 0 1 2 0M8.75 5a.75.75 0 0 0-1.5 0v2.5a.75.75 0 0 0 1.5 0z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </UniwindSvg>
  );
}

export function SlidersIcon(props: IconProps) {
  return (
    <UniwindSvg {...iconBase} {...props}>
      <Path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1" />
      <Circle cx="15" cy="7" r="2" />
      <Circle cx="9" cy="12" r="2" />
      <Circle cx="17" cy="17" r="2" />
    </UniwindSvg>
  );
}
