"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { gsap } from "@/lib/gsap";

/**
 * Rend la scène depuis le ticker GSAP (après Lenis et ScrollTrigger) au lieu de la
 * boucle rAF de R3F : les logos ancrés sur des éléments DOM ne « décrochent » jamais
 * d'une frame pendant le smooth scroll. À utiliser avec `frameloop="never"`.
 */
export function TickerDriver({ shouldRender }: { shouldRender?: () => boolean }) {
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    // `shouldRender` permet de sauter les frames inutiles (aucun logo visible).
    const tick = (time: number) => {
      if (!shouldRender || shouldRender()) advance(time);
    };
    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [advance, shouldRender]);
  return null;
}
