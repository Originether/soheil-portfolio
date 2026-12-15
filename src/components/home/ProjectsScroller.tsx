"use client";

import { useRef, useState } from "react";
import { projects } from "@/data/projects";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { clamp, cn, mixHex, pad2, smoothstep } from "@/lib/utils";
import { useLenis } from "@/components/layout/SmoothScroll";
import { ProjectGradient } from "@/components/ui/ProjectGradient";
import { ProjectPanel } from "./ProjectPanel";
import { homeStore } from "./homeStore";

const N = projects.length;
const ACCENTS = projects.map((p) => p.color.accent);

/** Transition entre deux projets (plateau autour de chaque projet). */
function blendAt(f: number) {
  const i = clamp(Math.floor(f), 0, N - 1);
  const j = Math.min(i + 1, N - 1);
  const t = smoothstep((f - i - 0.15) / 0.7);
  return { i, j, t };
}

/** Couleur interpolée en continu entre deux projets. */
function colorAt(list: string[], f: number) {
  const { i, j, t } = blendAt(f);
  return mixHex(list[i], list[j], t);
}

/**
 * Cœur de l'accueil : les 5 projets.
 *  - Desktop (≥1024 px, animations OK) : section épinglée (GSAP ScrollTrigger),
 *    ~1 écran de scroll par projet, fond interpolé, textes en reveal ligne par ligne.
 *  - Mobile / tablette / reduced-motion : panneaux empilés, snap doux (tactile),
 *    changement de couleur conservé.
 */
export function ProjectsScroller({ showFallback }: { showFallback: boolean }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const lenis = useLenis();

  useGSAP(
    () => {
      const el = section.current!;
      const panels = gsap.utils.toArray<HTMLElement>(".project-panel", el);
      const layers = gsap.utils.toArray<HTMLElement>("[data-stage-gradient]", el);
      const apply = (f: number) => {
        homeStore.f = f;
        el.style.setProperty("--stage-accent", colorAt(ACCENTS, f));
        // Fonds dégradés (mode épinglé) : le projet suivant se fond par-dessus le courant.
        const { i, j, t } = blendAt(f);
        layers.forEach((layer, k) => {
          const o = k === i ? 1 : k === j ? t : 0;
          layer.style.opacity = String(o);
          layer.style.visibility = o > 0.001 ? "visible" : "hidden";
          layer.dataset.paused = String(o < 0.001);
          // Les formes évoluent au fil du scroll : -1 (projet qui arrive) → 0 → 1 (projet qui part).
          layer.style.setProperty("--pg-c", clamp(f - k, -1, 1).toFixed(4));
        });
        const idx = Math.round(f);
        if (idx !== activeRef.current) {
          activeRef.current = idx;
          setActive(idx);
        }
      };

      // Entrée / sortie de la section (pour la présence des logos)
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom",
        end: "top top",
        onUpdate: (s) => (homeStore.enter = s.progress),
        onRefresh: (s) => (homeStore.enter = s.progress),
      });
      ScrollTrigger.create({
        trigger: el,
        start: "bottom bottom",
        end: "bottom top",
        refreshPriority: -1, // calculé après le pin (qui allonge la section)
        onUpdate: (s) => (homeStore.leave = s.progress),
        onRefresh: (s) => (homeStore.leave = s.progress),
      });

      const mm = gsap.matchMedia();
      mm.add(
        {
          pin: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
          reduce: "(prefers-reduced-motion: reduce)",
          coarse: "(pointer: coarse)",
        },
        (ctx) => {
          const { pin, reduce, coarse } = ctx.conditions as { pin: boolean; reduce: boolean; coarse: boolean };
          homeStore.pinned = pin;

          if (pin) {
            const lines = panels.map((p) => p.querySelectorAll<HTMLElement>(".reveal-line"));
            gsap.set(panels, { autoAlpha: 0 });
            gsap.set(panels[0], { autoAlpha: 1 });
            // y: 0 neutralise le translateY CSS anti-flash ; on pilote ensuite yPercent.
            lines.forEach((l, i) => gsap.set(l, { y: 0, yPercent: i === 0 ? 0 : 110 }));

            const tl = gsap.timeline({
              defaults: { ease: "none" },
              scrollTrigger: {
                trigger: el,
                start: "top top",
                end: () => `+=${(N - 1) * window.innerHeight}`,
                pin: stage.current,
                scrub: 0.6,
                anticipatePin: 1,
                invalidateOnRefresh: true,
                onUpdate: (s) => apply(s.progress * (N - 1)),
                onRefresh: (s) => apply(s.progress * (N - 1)),
              },
            });
            for (let i = 1; i < N; i++) {
              tl.to(lines[i - 1], { yPercent: -110, duration: 0.2, stagger: 0.012, ease: "power2.in" }, i - 0.76)
                .set(panels[i - 1], { autoAlpha: 0 }, i - 0.47)
                .set(panels[i], { autoAlpha: 1 }, i - 0.47)
                .fromTo(
                  lines[i],
                  { yPercent: 110 },
                  { yPercent: 0, duration: 0.28, stagger: 0.015, ease: "power3.out", immediateRender: false },
                  i - 0.45,
                );
            }
            tl.set({}, {}, N - 1); // durée totale = N-1 → progression ↔ index projet
            triggerRef.current = tl.scrollTrigger ?? null;
            return () => {
              triggerRef.current = null;
              homeStore.pinned = false;
            };
          }

          // ---- Mode empilé ----------------------------------------------------
          const tops = () => {
            const range = Math.max(1, el.offsetHeight - window.innerHeight);
            return panels.map((p) => clamp(p.offsetTop / range));
          };
          const st = ScrollTrigger.create({
            trigger: el,
            start: "top top",
            end: "bottom bottom",
            onUpdate: (s) => apply(progressToF(s.progress, tops())),
            onRefresh: (s) => apply(progressToF(s.progress, tops())),
            snap:
              coarse && !reduce
                ? {
                    snapTo: (value) => snapValue(value, panels, triggerRef.current),
                    duration: { min: 0.25, max: 0.6 },
                    delay: 0.08,
                    ease: "power2.inOut",
                  }
                : undefined,
          });
          triggerRef.current = st;

          if (!reduce) {
            panels.forEach((p) => {
              gsap.from(p.querySelectorAll(".reveal-line"), {
                yPercent: 110,
                duration: 1,
                stagger: 0.05,
                ease: "power3.out",
                scrollTrigger: { trigger: p, start: "top 70%", once: true },
              });
            });
          }
          return () => {
            triggerRef.current = null;
          };
        },
      );
      return () => mm.revert();
    },
    { scope: section },
  );

  const goTo = (i: number) => {
    const st = triggerRef.current;
    if (!st) return;
    const y = homeStore.pinned
      ? st.start + (i / (N - 1)) * (st.end - st.start)
      : st.start + (section.current?.querySelectorAll<HTMLElement>(".project-panel")[i]?.offsetTop ?? 0);
    if (lenis) lenis.scrollTo(y, { duration: 1.4 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section
      ref={section}
      id="projets"
      aria-labelledby="projets-title"
      className="projects-stage relative bg-black text-stage-ink"
    >
      <h2 id="projets-title" className="sr-only">
        Selected projects
      </h2>
      <div ref={stage} className="relative pinmode:h-svh pinmode:overflow-hidden">
        {/* Fonds dégradés animés, un par projet (mode épinglé ; en mode empilé, chaque panneau porte le sien) */}
        {projects.map((p, i) => (
          <ProjectGradient
            key={p.slug}
            color={p.color}
            pattern={p.logo}
            count={12}
            seed="stage"
            shade="left"
            data-stage-gradient={i}
            scroll="manual"
            className="hidden pinmode:block"
            style={{ opacity: i === 0 ? 1 : 0, visibility: i === 0 ? "visible" : "hidden" }}
          />
        ))}
        {/* Dégradé de profondeur */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_70%_at_75%_45%,rgb(255_255_255/0.07),transparent_60%),linear-gradient(to_bottom,rgb(0_0_0/0.15),transparent_30%,rgb(0_0_0/0.25))]"
        />

        {projects.map((p, i) => (
          <ProjectPanel key={p.slug} project={p} index={i} total={N} showFallback={showFallback} />
        ))}

        {/* Progression latérale (cliquable) */}
        <nav
          aria-label="Go to a project"
          className="absolute right-3 top-1/2 z-10 hidden -translate-y-1/2 flex-col gap-1 pinmode:flex xl:right-6"
        >
          {projects.map((p, i) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${pad2(i + 1)} — ${p.title}`}
              aria-current={active === i ? "step" : undefined}
              className="group flex min-h-11 min-w-11 items-center justify-end gap-3"
            >
              <span
                className={cn(
                  "text-eyebrow whitespace-nowrap transition-all duration-500",
                  active === i
                    ? "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 xl:opacity-100"
                    : "translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-70 group-focus-visible:opacity-70",
                )}
              >
                {p.title}
              </span>
              <span
                className={cn(
                  "block h-px transition-all duration-500",
                  active === i ? "w-10 bg-stage-ink" : "w-4 bg-stage-ink/40 group-hover:w-6",
                )}
              />
            </button>
          ))}
        </nav>
        <div
          aria-hidden
          className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 items-center gap-3 font-mono text-xs tracking-[0.14em] pinmode:flex"
        >
          <span>{pad2(active + 1)}</span>
          <span className="h-px w-16 bg-stage-ink/25">
            <span
              className="block h-full bg-stage-ink transition-[width] duration-500"
              style={{ width: `${((active + 1) / N) * 100}%` }}
            />
          </span>
          <span className="opacity-60">{pad2(N)}</span>
        </div>
      </div>
    </section>
  );
}

/** Convertit la progression de scroll en index continu (panneaux de hauteurs variables). */
function progressToF(p: number, tops: number[]) {
  for (let i = 0; i < tops.length - 1; i++) {
    if (p <= tops[i + 1]) {
      const span = tops[i + 1] - tops[i] || 1;
      return i + clamp((p - tops[i]) / span);
    }
  }
  return tops.length - 1;
}

/** Snap doux vers le panneau le plus proche, sauf à l'intérieur d'un panneau plus haut que l'écran. */
function snapValue(value: number, panels: HTMLElement[], st: ScrollTrigger | null) {
  if (!st) return value;
  const range = st.end - st.start;
  if (range <= 0) return value;
  const y = value * range;
  const vh = window.innerHeight;
  const points: number[] = [];
  for (const p of panels) {
    const top = p.offsetTop;
    const bottom = top + p.offsetHeight;
    if (p.offsetHeight > vh * 1.05 && y > top && y < bottom - vh) return value;
    points.push(top);
    if (p.offsetHeight > vh * 1.05) points.push(bottom - vh);
  }
  const nearest = points.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a), points[0]);
  return clamp(nearest / range);
}
