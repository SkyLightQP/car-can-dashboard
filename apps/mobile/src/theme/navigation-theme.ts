import { DarkTheme, DefaultTheme, type Theme } from 'expo-router';
import { useCSSVariable, useUniwind } from 'uniwind';

export function useNavigationTheme(): Theme {
  const { theme } = useUniwind();
  const background = String(useCSSVariable('--background'));
  const baseTheme = theme === 'dark' ? DarkTheme : DefaultTheme;

  return { ...baseTheme, colors: { ...baseTheme.colors, background, card: background } };
}
