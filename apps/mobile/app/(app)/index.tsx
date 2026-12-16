import { formatKm } from '@car-can-collector/domain/maintenance';
import { formatOneDecimal } from '@car-can-collector/domain/trip-stats';
import { Button } from 'heroui-native';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCSSVariable, useUniwind } from 'uniwind';

import { useSession } from '@/auth/session';
import { env } from '@/env';
import { useThemeToggle } from '@/theme/theme-preference';

const colorSwatches = [
  { token: '--background', className: 'bg-background' },
  { token: '--foreground', className: 'bg-foreground' },
  { token: '--surface', className: 'bg-surface' },
  { token: '--overlay', className: 'bg-overlay' },
  { token: '--muted', className: 'bg-muted' },
  { token: '--separator', className: 'bg-separator' },
  { token: '--border', className: 'bg-border' },
  { token: '--default', className: 'bg-default' },
  { token: '--default-foreground', className: 'bg-default-foreground' },
  { token: '--default-soft', className: 'bg-default-soft' },
  { token: '--default-soft-foreground', className: 'bg-default-soft-foreground' },
  { token: '--accent', className: 'bg-accent' },
  { token: '--accent-foreground', className: 'bg-accent-foreground' },
  { token: '--accent-hover', className: 'bg-accent-hover' },
  { token: '--accent-soft', className: 'bg-accent-soft' },
  { token: '--accent-soft-foreground', className: 'bg-accent-soft-foreground' },
  { token: '--focus', className: 'bg-focus' },
  { token: '--success', className: 'bg-success' },
  { token: '--success-foreground', className: 'bg-success-foreground' },
  { token: '--success-soft', className: 'bg-success-soft' },
  { token: '--success-soft-foreground', className: 'bg-success-soft-foreground' },
  { token: '--warning', className: 'bg-warning' },
  { token: '--warning-foreground', className: 'bg-warning-foreground' },
  { token: '--warning-soft', className: 'bg-warning-soft' },
  { token: '--warning-soft-foreground', className: 'bg-warning-soft-foreground' },
  { token: '--danger', className: 'bg-danger' },
  { token: '--danger-foreground', className: 'bg-danger-foreground' },
  { token: '--danger-soft', className: 'bg-danger-soft' },
  { token: '--danger-soft-foreground', className: 'bg-danger-soft-foreground' },
  { token: '--field-background', className: 'bg-field-background' },
  { token: '--field-border', className: 'bg-field-border' },
  { token: '--backdrop', className: 'bg-backdrop' },
  { token: '--chart-bar', className: 'bg-chart-bar' },
  { token: '--chart-grid', className: 'bg-chart-grid' },
  { token: '--car-outline', className: 'bg-car-outline' },
  { token: '--car-glass', className: 'bg-car-glass' },
  { token: '--zone-low', className: 'bg-zone-low' },
  { token: '--zone-normal', className: 'bg-zone-normal' },
  { token: '--zone-charging', className: 'bg-zone-charging' },
  { token: '--tab-bar-surface', className: 'bg-tab-bar-surface' },
  { token: '--tab-bar-border', className: 'bg-tab-bar-border' },
];

const otherTokens = [
  '--field-border-width',
  '--field-shadow',
  '--surface-shadow',
  '--overlay-shadow',
  '--tab-bar-shadow',
];

const fontWeights = [
  { name: 'font-normal', className: 'font-normal' },
  { name: 'font-medium', className: 'font-medium' },
  { name: 'font-semibold', className: 'font-semibold' },
  { name: 'font-bold', className: 'font-bold' },
];

const numberFormats = [
  { label: 'formatKm(12345)', value: formatKm(12345) },
  { label: "(1234).toLocaleString('ko-KR')", value: (1234).toLocaleString('ko-KR') },
  { label: 'formatOneDecimal(1234.56)', value: formatOneDecimal(1234.56) },
];

export default function TokenPreviewScreen() {
  const insets = useSafeAreaInsets();
  const { theme } = useUniwind();
  const { isDark, toggleTheme } = useThemeToggle();
  const { signOut } = useSession();
  const colorValues = useCSSVariable(colorSwatches.map((swatch) => swatch.token));
  const otherValues = useCSSVariable(otherTokens);

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-6 px-4"
      contentContainerStyle={{ paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24 }}
    >
      <View className="flex-row items-center justify-between">
        <Text className="text-lg font-bold text-foreground">토큰 미리보기 ({theme})</Text>
        <View className="flex-row gap-2">
          <Button size="sm" onPress={toggleTheme}>
            {isDark ? '라이트로 전환' : '다크로 전환'}
          </Button>
          <Button size="sm" variant="secondary" onPress={() => void signOut()}>
            로그아웃
          </Button>
        </View>
      </View>

      <Text className="text-sm font-normal text-muted">
        {env.vehicleProfile.model} · {env.vehicleProfile.plateNumber} · 권장 {env.recommendedTirePsi} psi
      </Text>

      <View className="gap-1">
        {fontWeights.map((weight) => (
          <Text key={weight.name} className={`${weight.className} text-base text-foreground`}>
            {weight.name} 가나다라 ABC 0123
          </Text>
        ))}
      </View>

      <View className="gap-1">
        {numberFormats.map((format) => (
          <View key={format.label} className="flex-row justify-between">
            <Text className="text-sm font-normal text-muted">{format.label}</Text>
            <Text testID={`number-${format.label}`} className="text-sm font-semibold text-foreground">
              {format.value}
            </Text>
          </View>
        ))}
      </View>

      <View className="flex-row flex-wrap">
        {colorSwatches.map((swatch, index) => (
          <View key={swatch.token} className="w-1/2 flex-row items-center gap-2 py-1.5">
            <View
              testID={`swatch${swatch.token}`}
              accessible
              accessibilityLabel={`swatch${swatch.token}`}
              className={`${swatch.className} size-7 rounded-md border border-border`}
            />
            <View className="flex-1">
              <Text className="text-xs font-medium text-foreground">{swatch.token}</Text>
              <Text className="text-[10px] font-normal text-muted">{String(colorValues[index])}</Text>
            </View>
          </View>
        ))}
      </View>

      <View className="gap-1">
        {otherTokens.map((token, index) => (
          <Text key={token} className="text-xs font-normal text-foreground">
            {token}: {String(otherValues[index])}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}
