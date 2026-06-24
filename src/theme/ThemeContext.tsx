import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useSQLiteContext } from 'expo-sqlite';

import { AppTheme } from '../database/db';
import { getTheme, setTheme as persistTheme } from '../database/settingsRepository';
import { darkColors, lightColors, ThemeColors } from './colors';

type ThemeContextValue = {
  theme: AppTheme;
  colors: ThemeColors;
  setTheme: (theme: AppTheme) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function AppThemeProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [theme, setThemeState] = useState<AppTheme>('dark');

  useEffect(() => {
    let mounted = true;
    void getTheme(db).then((storedTheme) => {
      if (mounted) {
        setThemeState(storedTheme);
      }
    });

    return () => {
      mounted = false;
    };
  }, [db]);

  const setTheme = useCallback(
    async (nextTheme: AppTheme) => {
      setThemeState(nextTheme);
      await persistTheme(db, nextTheme);
    },
    [db],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      colors: theme === 'light' ? lightColors : darkColors,
      setTheme,
    }),
    [setTheme, theme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme() {
  const value = useContext(ThemeContext);

  if (!value) {
    throw new Error('useAppTheme must be used inside AppThemeProvider');
  }

  return value;
}

export function useThemeColors() {
  return useAppTheme().colors;
}
