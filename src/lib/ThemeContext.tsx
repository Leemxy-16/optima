/**
 * Optima global theming.
 *
 * Three modes are exposed: 'light', 'dark' and 'system'. 'system' follows the
 * OS preference live (via matchMedia) so a student who flips their phone into
 * night mode sees Optima follow without reopening the app.
 *
 * Tailwind v4 resolves `dark:` through the `prefers-color-scheme` media query
 * by default, which makes a manual override impossible. index.css therefore
 * redefines the variant as class-based:
 *
 *   @custom-variant dark (&:where(.dark, .dark *));
 *
 * ...and this provider owns the `.dark` class on <html>. The matching
 * first-paint script in index.html applies the same class before React mounts
 * so there is no light-mode flash on load.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

/** Keep in sync with the first-paint script in index.html. */
export const THEME_STORAGE_KEY = 'optima_theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

interface ThemeContextType {
  /** What the student chose. */
  mode: ThemeMode;
  /** What is actually on screen once 'system' is resolved. */
  resolvedTheme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  /** Light -> Dark -> System -> Light. Used by the navbar toggle. */
  cycleMode: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

/** localStorage throws in private-mode Safari and some embedded webviews. */
function readStoredMode(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

function prefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(DARK_QUERY).matches;
}

function resolve(mode: ThemeMode): ResolvedTheme {
  if (mode === 'system') return prefersDark() ? 'dark' : 'light';
  return mode;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<ThemeMode>(readStoredMode);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => resolve(readStoredMode()));

  // Paint the resolved theme onto <html> and persist the choice. `colorScheme`
  // makes native controls (scrollbars, date pickers, form widgets) follow too.
  useEffect(() => {
    const next = resolve(mode);
    setResolvedTheme(next);

    const root = document.documentElement;
    root.classList.toggle('dark', next === 'dark');
    root.style.colorScheme = next;

    try {
      localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      /* Non-fatal: the theme simply will not persist across reloads. */
    }
  }, [mode]);

  // While on 'system', track OS changes live.
  useEffect(() => {
    if (mode !== 'system' || !window.matchMedia) return;

    const query = window.matchMedia(DARK_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      const next: ResolvedTheme = event.matches ? 'dark' : 'light';
      setResolvedTheme(next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      document.documentElement.style.colorScheme = next;
    };

    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [mode]);

  const setMode = useCallback((next: ThemeMode) => setModeState(next), []);

  // The functional updater matters here: two rapid clicks land in the same
  // React batch, and reading `mode` from the closure would make both compute
  // the same next value, so the second click would be swallowed.
  const cycleMode = useCallback(() => {
    setModeState((prev) => (prev === 'light' ? 'dark' : prev === 'dark' ? 'system' : 'light'));
  }, []);

  const value = useMemo(
    () => ({ mode, resolvedTheme, setMode, cycleMode }),
    [mode, resolvedTheme, setMode, cycleMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
