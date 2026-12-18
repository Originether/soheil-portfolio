"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { profile } from "@/data/profile";
import { gsap, useGSAP } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { Media } from "@/components/ui/Media";
import { LinkButton } from "@/components/ui/Button";
import { HeroBackdrop } from "./HeroBackdrop";
import { useSiteEntranceReady } from "@/lib/intro";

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

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  // Les animations d'entrée attendent la fin de l'écran d'intro (s'il est affiché).
  const play = useSiteEntranceReady();

  useGSAP(
    () => {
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
    <section ref={ref} aria-labelledby="hero-title" className="relative isolate">
      {/* Bloc d'introduction posé sur la vidéo de fond floutée */}
      <div className="relative isolate sec-b-16 sec-t-28 md:sec-b-20 md:sec-t-36">
        <HeroBackdrop media={profile.heroBackground} play={play} />
      <div className="container-x grid items-center el-gap-y-8 lg:min-h-[calc(100svh-9rem)] lg:grid-cols-12 lg:el-gap-x-10">
        <div className="lg:col-span-8 xl:col-span-7">
          <h1 id="hero-title" className="text-display-xl">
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
            <p className="text-lead blk-mt-8 max-w-2xl">{profile.tagline}</p>
            <p className="txt-mt-5 max-w-xl text-fg-muted">{profile.intro}</p>
            <div className="blk-mt-9 flex flex-wrap gap-3">
              <a
                href="#projets"
                className="group inline-flex min-h-12 items-center gap-3 rounded-full bg-fg px-6 text-sm font-medium text-bg transition-colors hover:bg-fg/85"
              >
                View projects
              </a>
              <LinkButton href="/contact" variant="outline">
                Get in touch
              </LinkButton>
            </div>
          </motion.div>
        </div>

      </div>
      </div>

      {/* Vidéos d'illustration */}
      <div className="container-x" data-hero-parallax>
        <div className="grid el-gap-4 md:grid-cols-12 md:el-gap-6">
          {profile.heroMedia.map((m, i) => (
            <motion.div
              key={m.src}
              className={i === 0 ? "md:col-span-7" : "md:col-span-5 md:blk-mt-24"}
              initial={{ opacity: 0, y: 40 }}
              animate={play ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 1.1, delay: 0.8 + i * 0.12, ease }}
            >
              <Media media={m} priority={i === 0} />
            </motion.div>
          ))}
        </div>
      </div>

      <div className="sec-b-16 md:sec-b-24" aria-hidden />
    </section>
  );
}
