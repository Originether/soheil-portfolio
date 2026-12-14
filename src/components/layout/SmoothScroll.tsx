"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

const LenisContext = createContext<Lenis | null>(null);

/** Accès à l'instance Lenis (null si smooth scroll désactivé). */
export const useLenis = () => useContext(LenisContext);

/**
 * Smooth scroll global (Lenis) synchronisé avec GSAP ScrollTrigger :
 * le ticker GSAP pilote Lenis, et chaque scroll Lenis met à jour ScrollTrigger.
 * Désactivé si `prefers-reduced-motion`.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    const instance = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      autoRaf: false,
    });
    instance.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(raf, false, true); // prioritaire : Lenis avance avant les scènes 3D
    gsap.ticker.lagSmoothing(0);
    // Publication de l'instance une fois créée (système externe → état React).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLenis(instance);
    return () => {
      gsap.ticker.remove(raf);
      instance.destroy();
      setLenis(null);
    };
  }, [reduced]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
