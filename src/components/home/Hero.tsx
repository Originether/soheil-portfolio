"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { profile } from "@/data/profile";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { Media } from "@/components/ui/Media";
import { LinkButton } from "@/components/ui/Button";
import { LogoFallback } from "@/components/three/LogoFallback";
import { SS_PALETTE } from "@/components/three/types";
import { useSiteEntranceReady } from "@/lib/intro";
import { homeStore } from "./homeStore";

const ease = [0.16, 1, 0.3, 1] as const;

function Line({ children, delay, className, play }: { children: React.ReactNode; delay: number; className?: string; play: boolean }) {
  return (
    <span className={cn("block overflow-hidden pb-[0.06em]", className)}>
      <motion.span
        className="block"
        initial={{ y: "105%" }}
        animate={play ? { y: "0%" } : undefined}
        transition={{ duration: 1.1, delay, ease }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function Hero({ show3DFallback }: { show3DFallback: boolean }) {
  const ref = useRef<HTMLElement>(null);
  // Les animations d'entrée attendent la fin de l'écran d'intro (s'il est affiché).
  const play = useSiteEntranceReady();

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: ref.current,
        start: "top top",
        end: "bottom top",
        onUpdate: (s) => (homeStore.heroOut = s.progress),
        onRefresh: (s) => (homeStore.heroOut = s.progress),
      });
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.to("[data-hero-parallax]", {
          yPercent: -12,
          ease: "none",
          scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
    },
    { scope: ref },
  );

  return (
    <section ref={ref} aria-labelledby="hero-title" className="relative pt-28 md:pt-36">
      <div className="container-x grid items-center gap-y-8 lg:min-h-[calc(100svh-9rem)] lg:grid-cols-12 lg:gap-x-10">
        <div className="order-2 lg:order-1 lg:col-span-7">
          <motion.p
            className="text-eyebrow flex flex-wrap items-center gap-x-3 gap-y-1 text-fg-subtle"
            initial={{ opacity: 0 }}
            animate={play ? { opacity: 1 } : undefined}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <span className="inline-block size-2 rounded-full bg-emerald-500" aria-hidden />
            Portfolio — {profile.availability}
          </motion.p>
          <h1 id="hero-title" className="text-display-xl mt-6">
            <Line delay={0.25} play={play}>{profile.name}</Line>
            <Line delay={0.38} play={play} className="text-fg-muted">
              — {profile.role}
            </Line>
          </h1>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={play ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, delay: 0.6, ease }}
          >
            <p className="text-lead mt-8 max-w-2xl">{profile.tagline}</p>
            <p className="mt-5 max-w-xl text-fg-muted">{profile.intro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="#projets"
                className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-fg px-6 text-sm font-medium text-bg transition-colors hover:bg-fg/85"
              >
                Voir les projets
                <span aria-hidden className="transition-transform group-hover:translate-y-0.5">↓</span>
              </a>
              <LinkButton href="/contact" variant="outline">
                Me contacter
              </LinkButton>
            </div>
          </motion.div>
        </div>

        {/* Emplacement du logo 3D SS (la scène partagée s'y ancre) */}
        <div className="order-1 lg:order-2 lg:col-span-5">
          <div
            data-anchor="hero"
            className="relative mx-auto aspect-square w-[min(68vw,22rem)] lg:w-full lg:max-w-[34rem]"
          >
            <div
              className={cn(
                "absolute inset-0 p-[14%] transition-opacity duration-700",
                show3DFallback ? "opacity-100" : "opacity-0",
              )}
            >
              <LogoFallback logo="ss" palette={SS_PALETTE} title="Monogramme SS" />
            </div>
          </div>
        </div>
      </div>

      {/* Vidéos d'illustration */}
      <div className="container-x mt-16 md:mt-20" data-hero-parallax>
        <div className="grid gap-4 md:grid-cols-12 md:gap-6">
          {profile.heroMedia.map((m, i) => (
            <motion.div
              key={m.src}
              className={i === 0 ? "md:col-span-7" : "md:col-span-5 md:mt-24"}
              initial={{ opacity: 0, y: 40 }}
              animate={play ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 1.1, delay: 0.8 + i * 0.12, ease }}
            >
              <Media media={m} priority={i === 0} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Indicateur de scroll */}
      <div className="container-x flex justify-center py-14 md:justify-start">
        <a href="#projets" className="group flex min-h-11 items-center gap-4 text-fg-muted hover:text-fg">
          <span className="relative block h-10 w-px overflow-hidden bg-line" aria-hidden>
            <span className="scroll-cue-bar absolute inset-x-0 top-0 h-1/2 bg-fg" />
          </span>
          <span className="text-eyebrow">Scroll — 5 projets</span>
        </a>
      </div>
    </section>
  );
}
