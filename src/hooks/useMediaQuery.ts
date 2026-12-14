"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Abonnement SSR-safe à une media query. `serverValue` est utilisé au rendu serveur. */
export function useMediaQuery(query: string, serverValue = false) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const usePrefersReducedMotion = () =>
  useMediaQuery("(prefers-reduced-motion: reduce)", false);
export const useIsFinePointer = () =>
  useMediaQuery("(hover: hover) and (pointer: fine)", false);
export const useIsDesktop = () => useMediaQuery("(min-width: 1024px)", false);
