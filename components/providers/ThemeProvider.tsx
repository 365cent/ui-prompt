"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ThemeMode = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  mode: ThemeMode;
  resolvedTheme: ResolvedTheme;
  systemTheme: ResolvedTheme;
  isDarkMode: boolean;
  setMode: (mode: ThemeMode) => void;
}

const STORAGE_KEY = "color-scheme";

const ThemeContext = createContext<ThemeContextValue | null>(null);

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function readStoredMode(): ThemeMode {
  if (typeof window === "undefined") return "system";
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Storage unavailable (private mode / blocked site data)
  }
  return "system";
}

function applyThemeToDocument(mode: ThemeMode, systemTheme: ResolvedTheme) {
  if (typeof document === "undefined") return;
  const resolved: ResolvedTheme = mode === "system" ? systemTheme : mode;
  const metaContent = mode === "system" ? "light dark" : mode;

  let meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "color-scheme";
    document.head.appendChild(meta);
  }
  meta.content = metaContent;

  document.documentElement.dataset.mode = resolved;
  document.documentElement.classList.toggle("dark", resolved === "dark");
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("system");
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>("light");

  useEffect(() => {
    const initialSystem = getSystemTheme();
    const initialMode = readStoredMode();
    applyThemeToDocument(initialMode, initialSystem);
    queueMicrotask(() => {
      setSystemTheme(initialSystem);
      setModeState(initialMode);
    });

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleMediaChange = (event: MediaQueryListEvent) => {
      const nextSystem: ResolvedTheme = event.matches ? "dark" : "light";
      setSystemTheme(nextSystem);
      // Do NOT erase pinned localStorage preference when OS scheme matches it
      const currentMode = readStoredMode();
      applyThemeToDocument(currentMode, nextSystem);
    };

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const nextMode: ThemeMode =
        event.newValue === "light" || event.newValue === "dark"
          ? event.newValue
          : "system";
      const nextSystem = getSystemTheme();
      setModeState(nextMode);
      applyThemeToDocument(nextMode, nextSystem);
    };

    mediaQuery.addEventListener("change", handleMediaChange);
    window.addEventListener("storage", handleStorageChange);
    return () => {
      mediaQuery.removeEventListener("change", handleMediaChange);
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const setMode = useCallback((nextMode: ThemeMode) => {
    setModeState(nextMode);
    const currentSystem = getSystemTheme();
    setSystemTheme(currentSystem);
    applyThemeToDocument(nextMode, currentSystem);
    try {
      if (nextMode === "system") {
        window.localStorage.removeItem(STORAGE_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEY, nextMode);
      }
    } catch {
      // Ignore storage errors; theme is still applied in memory/DOM
    }
  }, []);

  const resolvedTheme: ResolvedTheme = mode === "system" ? systemTheme : mode;

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      resolvedTheme,
      systemTheme,
      isDarkMode: resolvedTheme === "dark",
      setMode,
    }),
    [mode, resolvedTheme, systemTheme, setMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}
