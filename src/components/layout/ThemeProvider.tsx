"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import { themeConfig, type ResolvedTheme, type ThemeMode } from "@/config/theme";
import { readStoredMode, resolveAuto } from "@/lib/theme";

type ThemeContextValue = {
  mode: ThemeMode;
  theme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

// ---- Petit store externe basé sur les attributs de <html> -------------------
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const getSnapshot = () => {
  const d = document.documentElement;
  return `${d.getAttribute("data-theme-mode") ?? "auto"}|${d.getAttribute("data-theme") ?? "dark"}`;
};
const getServerSnapshot = () => "auto|dark";

let animTimer: ReturnType<typeof setTimeout> | undefined;
function apply(mode: ThemeMode, animate: boolean) {
  const d = document.documentElement;
  const theme = mode === "auto" ? resolveAuto() : mode;
  if (d.getAttribute("data-theme") === theme && d.getAttribute("data-theme-mode") === mode) return;
  if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    d.classList.add("theme-anim");
    clearTimeout(animTimer);
    animTimer = setTimeout(() => d.classList.remove("theme-anim"), 650);
  }
  d.setAttribute("data-theme", theme);
  d.setAttribute("data-theme-mode", mode);
  d.style.colorScheme = theme;
  emit();
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const snap = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [mode, theme] = snap.split("|") as [ThemeMode, ResolvedTheme];

  const setMode = useCallback((next: ThemeMode) => {
    try {
      if (next === "auto") localStorage.removeItem(themeConfig.storageKey);
      else localStorage.setItem(themeConfig.storageKey, next);
    } catch {
      /* stockage indisponible : on applique quand même */
    }
    apply(next, true);
  }, []);

  // Mode Auto : re-vérifie l'heure régulièrement (ex. passage de 18:59 à 19:00).
  useEffect(() => {
    const tick = () => {
      if (readStoredMode() === "auto") apply("auto", true);
    };
    tick();
    const id = setInterval(tick, themeConfig.recheckInterval);
    const onStorage = (e: StorageEvent) => {
      if (e.key === themeConfig.storageKey) apply(readStoredMode(), true);
    };
    window.addEventListener("storage", onStorage);
    return () => {
      clearInterval(id);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const value = useMemo(() => ({ mode, theme, setMode }), [mode, theme, setMode]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme doit être utilisé dans <ThemeProvider>");
  return ctx;
}
