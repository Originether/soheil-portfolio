"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";

type SphereConfig = {
  /** Diamètre (unités CSS). */
  size: string;
  /** Position de départ dans l'écran (vw / vh). */
  left: string;
  top: string;
  /** Déplacement total sur la hauteur de la page (vh, vw), rotation et échelle. */
  dy: number;
  dx: number;
  scale: [number, number];
  /** Variante visuelle (voir globals.css). */
  tone: "a" | "b" | "c";
  blur?: number;
};

/**
 * Sphères de la page About. Elles sont placées sur les bords de l'écran pour
 * encadrer les visuels (portrait, compétences) et traversent l'écran à des
 * vitesses différentes au fil du scroll (parallaxe).
 */
const SPHERES: SphereConfig[] = [
  { size: "min(46vw, 40rem)", left: "58vw", top: "8vh", dy: -70, dx: -8, scale: [1, 1.25], tone: "a" },
  { size: "min(26vw, 22rem)", left: "-6vw", top: "52vh", dy: -120, dx: 10, scale: [0.9, 1.15], tone: "b" },
  { size: "min(14vw, 12rem)", left: "40vw", top: "78vh", dy: -180, dx: -14, scale: [1, 0.8], tone: "c" },
  { size: "min(62vw, 54rem)", left: "-20vw", top: "110vh", dy: -150, dx: 6, scale: [0.85, 1.1], tone: "a", blur: 18 },
  { size: "min(18vw, 15rem)", left: "80vw", top: "130vh", dy: -210, dx: -18, scale: [1.1, 0.9], tone: "b" },
  { size: "min(9vw, 7rem)", left: "18vw", top: "160vh", dy: -260, dx: 20, scale: [1, 1.3], tone: "c" },
];

function Sphere({ cfg, progress, still }: { cfg: SphereConfig; progress: MotionValue<number>; still: boolean }) {
  const y = useTransform(progress, [0, 1], ["0vh", `${still ? 0 : cfg.dy}vh`]);
  const x = useTransform(progress, [0, 1], ["0vw", `${still ? 0 : cfg.dx}vw`]);
  const scale = useTransform(progress, [0, 1], still ? [1, 1] : cfg.scale);
  return (
    <motion.span
      className={`about-sphere about-sphere-${cfg.tone}`}
      style={{
        width: cfg.size,
        left: cfg.left,
        top: cfg.top,
        x,
        y,
        scale,
        filter: cfg.blur ? `blur(${cfg.blur}px)` : undefined,
      }}
    />
  );
}

/**
 * Fond de la page About : dégradé noir / vert très sombre (version claire en
 * thème clair) et sphères qui se déplacent au scroll. Le calque est « sticky »
 * dans un conteneur de la hauteur de la page : il ne déborde jamais sur le pied
 * de page.
 */
export function AboutAtmosphere({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const still = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const glow = useTransform(scrollYProgress, [0, 1], ["20%", "80%"]);

  return (
    <div ref={ref} className="relative isolate">
      <div aria-hidden className="about-atmo absolute inset-0 -z-10 overflow-clip">
        <motion.div className="about-atmo-view sticky top-0 h-svh w-full overflow-clip" style={{ ["--glow-y" as string]: glow }}>
          {SPHERES.map((s, i) => (
            <Sphere key={i} cfg={s} progress={scrollYProgress} still={still} />
          ))}
        </motion.div>
      </div>
      {children}
    </div>
  );
}
