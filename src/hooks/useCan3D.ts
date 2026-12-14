"use client";

import { useSyncExternalStore } from "react";
import { hasWebGL } from "@/lib/webgl";
import { usePrefersReducedMotion } from "./useMediaQuery";

const noop = () => () => {};

/**
 * `true` si on peut afficher les logos 3D : WebGL disponible ET pas de
 * `prefers-reduced-motion`. Côté serveur → `false` (le fallback SVG est rendu).
 */
export function useCan3D() {
  const webgl = useSyncExternalStore(noop, hasWebGL, () => false);
  const reduced = usePrefersReducedMotion();
  return webgl && !reduced;
}
