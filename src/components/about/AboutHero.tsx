"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { profile } from "@/data/profile";
import { Media } from "@/components/ui/Media";
import { Logo3D } from "@/components/three/Logo3D";
import { SS_PALETTE } from "@/components/three/types";

const ease = [0.16, 1, 0.3, 1] as const;

export function AboutHero() {
  const ref = useRef<HTMLElement>(null);
  return (
    <section ref={ref} aria-labelledby="about-title" className="container-x pt-32 md:pt-44">
      <div className="grid gap-12 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="text-eyebrow text-fg-subtle">À propos</p>
          <h1 id="about-title" className="text-display-xl mt-5">
            {["UX Designer,", "chercheur", "& créatif"].map((l, i) => (
              <span key={l} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className={i === 0 ? "block" : "block text-fg-muted"}
                  initial={{ y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 1.1, delay: 0.2 + i * 0.1, ease }}
                >
                  {l}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.p
            className="text-lead mt-10 max-w-2xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.55, ease }}
          >
            {profile.about.intro}
          </motion.p>
        </div>
        <motion.div
          className="relative lg:col-span-4 lg:col-start-9"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.4, ease }}
        >
          <Media media={profile.about.portrait} priority sizes="(min-width: 1024px) 33vw, 100vw" className="rounded-3xl" />
          <div className="absolute -bottom-10 -left-6 rounded-full border border-line bg-glass p-2 backdrop-blur-xl md:-left-10">
            <Logo3D logo="ss" palette={SS_PALETTE} title="Monogramme SS en 3D" scrollTarget={ref} className="size-28 md:size-32" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
