"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  DAISY_THEMES,
  DEFAULT_THEME,
  isDaisyTheme,
  LEGACY_THEME_STORAGE_KEY,
  THEME_STORAGE_KEY,
  type DaisyTheme,
} from "@/lib/themes";

export { DAISY_THEMES, type DaisyTheme };

type ThemeContextValue = {
  theme: DaisyTheme;
  setTheme: (theme: DaisyTheme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readStoredTheme(): DaisyTheme {
  if (typeof window === "undefined") return DEFAULT_THEME;

  try {
    const stored =
      localStorage.getItem(THEME_STORAGE_KEY) ??
      localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (isDaisyTheme(stored)) return stored;
  } catch {
    // localStorage unavailable
  }
  return DEFAULT_THEME;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<DaisyTheme>(DEFAULT_THEME);

  useEffect(() => {
    const initial = readStoredTheme();
    setThemeState(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
      localStorage.removeItem(LEGACY_THEME_STORAGE_KEY);
    } catch {
      // localStorage unavailable
    }
  }, [theme]);

  const setTheme = useCallback((next: DaisyTheme) => {
    setThemeState(next);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
