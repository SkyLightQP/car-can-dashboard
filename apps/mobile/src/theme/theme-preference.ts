import * as SecureStore from 'expo-secure-store';
import { Uniwind, useUniwind } from 'uniwind';

const THEME_KEY = 'theme';

export function applyStoredTheme() {
  Uniwind.setTheme(SecureStore.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light');
}

export function useThemeToggle() {
  const { theme } = useUniwind();
  const isDark = theme === 'dark';

  const toggleTheme = () => {
    const nextTheme = isDark ? 'light' : 'dark';
    Uniwind.setTheme(nextTheme);
    SecureStore.setItem(THEME_KEY, nextTheme);
  };

  return { isDark, toggleTheme };
}
