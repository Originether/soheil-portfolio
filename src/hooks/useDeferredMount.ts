"use client";

import { useEffect, useState } from "react";

/**
 * Devient `true` une fois la page chargée et le thread principal au repos
 * (+ `delay` ms). Sert à différer le montage des canvas WebGL : le contenu
 * et les fallbacks SVG s'affichent d'abord, la 3D arrive ensuite en fondu.
 */
export function useDeferredMount(enabled: boolean, delay = 600) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!enabled || ready) return;
    let idleId: number | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const start = () => {
      timer = setTimeout(() => {
        if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(() => setReady(true), { timeout: 2000 });
        else setReady(true);
      }, delay);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      clearTimeout(timer);
      if (idleId !== undefined) window.cancelIdleCallback?.(idleId);
    };
  }, [enabled, ready, delay]);
  return enabled && ready;
}
