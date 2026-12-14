"use client";

import { useCallback, useEffect, useEffectEvent, useRef } from "react";
import { getIntroTimings } from "@/config/intro";
import { gsap } from "@/lib/gsap";
import { introClock } from "@/lib/intro";

type Options = {
  enabled: boolean;
  reduced: boolean;
  /** À chaque mise à jour de l'horloge (DOM : barre, boîtes, flou…). */
  onTick: (t: number) => void;
  /** Début de la transition de sortie. */
  onExit: () => void;
  /** Fin : l'intro doit être retirée. */
  onDone: () => void;
};

/**
 * Horloge unique de l'intro : une timeline GSAP fait passer `introClock.t` de 0 à TOTAL
 * (linéaire). Tout le reste (textes, barre, sphère, cartes, flou, sortie) en dépend.
 * Comme les scènes 3D sont rendues depuis le même ticker GSAP, tout reste synchrone.
 */
export function useIntroTimeline({ enabled, reduced, onTick, onExit, onDone }: Options) {
  const tl = useRef<gsap.core.Timeline | null>(null);
  const tick = useEffectEvent(() => onTick(introClock.t));
  const exit = useEffectEvent(onExit);
  const done = useEffectEvent(onDone);

  useEffect(() => {
    if (!enabled) return;
    const tm = getIntroTimings(reduced);
    introClock.t = 0;
    introClock.timings = tm;
    const timeline = gsap.timeline({ onUpdate: tick, onComplete: done });
    timeline.to(introClock, { t: tm.total, duration: tm.total, ease: "none" }, 0);
    timeline.call(exit, undefined, tm.exitAt);
    tl.current = timeline;
    tick();
    return () => {
      timeline.kill();
      tl.current = null;
    };
  }, [enabled, reduced]);

  /** Saute directement à la transition de sortie (bouton « Passer » / Échap). */
  const skip = useCallback(() => {
    const timeline = tl.current;
    const tm = introClock.timings;
    if (!timeline || !tm || timeline.time() >= tm.exitAt) return;
    timeline.seek(Math.max(0, tm.exitAt - 0.001));
  }, []);

  return { skip };
}
