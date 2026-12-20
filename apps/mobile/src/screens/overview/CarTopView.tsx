import type { StatusLevel, TirePosition, TireReading } from '@car-can-collector/domain/types/dashboard';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { useCSSVariable } from 'uniwind';

const VIEWBOX_WIDTH = 120;

const VIEWBOX_HEIGHT = 260;

const DIAGRAM_WIDTH = 80;

const DIAGRAM_HEIGHT = (DIAGRAM_WIDTH * VIEWBOX_HEIGHT) / VIEWBOX_WIDTH;

const tireOrigin: Record<TirePosition, { x: number; y: number }> = {
  frontLeft: { x: 8, y: 44 },
  frontRight: { x: 96, y: 44 },
  rearLeft: { x: 8, y: 172 },
  rearRight: { x: 96, y: 172 },
};

export function CarTopView({ readings }: { readings: TireReading[] }) {
  const [accent, warning, danger, chartBar, surface, carOutline, carGlass, defaultFill] = useCSSVariable([
    '--accent',
    '--warning',
    '--danger',
    '--chart-bar',
    '--surface',
    '--car-outline',
    '--car-glass',
    '--default',
  ]).map(String);
  const tireFillByStatus: Record<StatusLevel, string> = { normal: accent, warning, critical: danger };

  return (
    <View accessibilityLabel="위에서 본 차량과 타이어 공기압" accessible className="w-20" role="img">
      <Svg height={DIAGRAM_HEIGHT} viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`} width={DIAGRAM_WIDTH}>
        {readings.map((reading) => (
          <Rect
            fill={reading.status ? tireFillByStatus[reading.status] : chartBar}
            height={44}
            key={reading.position}
            rx={6}
            width={16}
            x={tireOrigin[reading.position].x}
            y={tireOrigin[reading.position].y}
          />
        ))}
        <Rect fill={surface} height={240} rx={36} stroke={carOutline} strokeWidth={1.5} width={84} x={18} y={10} />
        <Path d="M30 84 C40 74 80 74 90 84 L86 112 L34 112 Z" fill={carGlass} />
        <Rect fill={defaultFill} height={60} rx={8} width={52} x={34} y={118} />
        <Path d="M34 184 L86 184 L90 206 C80 214 40 214 30 206 Z" fill={carGlass} />
      </Svg>
    </View>
  );
}
