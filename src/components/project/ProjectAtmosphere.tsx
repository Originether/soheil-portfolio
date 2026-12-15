"use client";

import { useEffect, useId, useMemo, useRef, type CSSProperties } from "react";
import type { LogoKey } from "@/data/projects";
import { buildShapes, type Shape } from "@/components/ui/projectShapes";
import { ShapeArt, ShapeDefs } from "@/components/ui/ShapeArt";

const COUNT = 14;

function StreamShape({ shape, pattern, id }: { shape: Shape; pattern: LogoKey; id: string }) {
  return (
    <span
      className="pa-shape"
      data-pa-shape
      style={
        {
          left: `${shape.x}%`,
          width: `min(${shape.size}vw, ${Math.round(shape.size * 0.95 * 10) / 10}rem)`,
          transform: `translate3d(0, ${Math.round(shape.y * 100)}vh, 0) rotate(${shape.rot}deg)`,
          filter: shape.blur ? `blur(${shape.blur}px)` : undefined,
        } as CSSProperties
      }
    >
      <span
        className={`ps-anim ps-anim-${pattern}`}
        style={{ animationDuration: `${shape.dur}s`, animationDelay: `${shape.delay}s` }}
      >
        <ShapeArt shape={shape} id={id} />
      </span>
    </span>
  );
}

/**
 * Fond des pages projet : les formes du projet (sphères, rectangles, triangles,
 * hexagones ou orbites) défilent en boucle à des vitesses différentes pendant
 * toute la lecture, du début de la page jusqu'à la fin du projet. Le calque
 * est « sticky » dans un conteneur qui n'englobe pas le pied de page.
 */
export function ProjectAtmosphere({ pattern, children }: { pattern: LogoKey; children: React.ReactNode }) {
  const wrap = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const shapes = useMemo(() => buildShapes(pattern, COUNT, "page", "stream"), [pattern]);

  useEffect(() => {
    const root = wrap.current;
    const viewport = view.current;
    if (!root || !viewport) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = Array.from(viewport.querySelectorAll<HTMLElement>("[data-pa-shape]"));
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const rect = root.getBoundingClientRect();
      // Rien à faire quand la page projet est hors écran (pied de page).
      if (rect.bottom < 0 || rect.top > vh) return;
      const scrolled = -rect.top;
      const pad = Math.max(vh * 0.5, 460);
      const band = vh + 2 * pad;
      nodes.forEach((el, i) => {
        const s = shapes[i];
        const base = s.y * band;
        const y = ((((base - scrolled * s.speed) % band) + band) % band) - pad;
        el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) rotate(${(s.rot + scrolled * s.spin).toFixed(2)}deg)`;
      });
      const p = Math.min(1, Math.max(0, scrolled / Math.max(1, rect.height - vh)));
      viewport.style.setProperty("--glow-y", `${(15 + p * 70).toFixed(1)}%`);
      viewport.style.setProperty("--glow-x", `${(75 - Math.sin(p * Math.PI * 2) * 45).toFixed(1)}%`);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(raf);
    };
  }, [shapes]);

  return (
    <div ref={wrap} className="relative isolate">
      <div aria-hidden className="project-atmo pointer-events-none absolute inset-0 -z-10 overflow-clip">
        <div ref={view} className="project-atmo-view sticky top-0 h-svh w-full overflow-clip">
          <ShapeDefs id={id} />
          {shapes.map((s, i) => (
            <StreamShape key={i} shape={s} pattern={pattern} id={id} />
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}
