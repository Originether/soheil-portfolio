"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import type { Project } from "@/data/projects";
import { pad2 } from "@/lib/utils";
import { Media } from "@/components/ui/Media";
import { Logo3D } from "@/components/three/Logo3D";
import { ProjectGradient } from "@/components/ui/ProjectGradient";

const ease = [0.16, 1, 0.3, 1] as const;

export function ProjectHero({ project: p, index }: { project: Project; index: number }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <section
      ref={ref}
      aria-labelledby="project-title"
      className="relative isolate flex min-h-svh flex-col justify-end overflow-hidden text-[color:var(--p-on)]"
      style={{ background: "#000" }}
    >
      {/* Fond : dégradé animé du projet, puis la vidéo mood plein écran dès qu'elle est fournie */}
      <ProjectGradient color={p.color} pattern={p.logo} count={12} seed="hero" className="-z-30" />
      {p.heroMedia.ready && (
        <div className="absolute inset-0 -z-20">
          <Media media={p.heroMedia} fill parallax priority sizes="100vw" />
        </div>
      )}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(0_0_0/0.85)_0%,rgb(0_0_0/0.5)_35%,transparent_75%),linear-gradient(to_right,rgb(0_0_0/0.55),transparent_60%)]"
      />

      {/* Logo 3D animé en superposition */}
      <div className="pointer-events-none absolute inset-x-0 top-24 flex justify-center md:top-28 lg:inset-x-auto lg:right-[5%] lg:top-1/2 lg:-translate-y-1/2">
        <Logo3D
          logo={p.logo}
          palette={p.color}
          title={`3D logo of the ${p.title} project`}
          scrollTarget={ref}
          className="aspect-square w-[min(72vw,20rem)] md:w-[24rem] lg:w-[min(38vw,36rem)]"
        />
      </div>

      <div className="container-x relative pb-28 pt-[min(90vw,28rem)] md:pb-24 lg:pt-40">
        <motion.p
          className="text-eyebrow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          Project {pad2(index + 1)} — {p.year}
        </motion.p>
        <h1 id="project-title" className="text-display-xl mt-4 max-w-4xl">
          <span className="block overflow-hidden pb-[0.06em]">
            <motion.span
              className="block"
              initial={{ y: "105%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 1.1, delay: 0.35, ease }}
            >
              {p.title}
            </motion.span>
          </span>
        </h1>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.55, ease }}
        >
          <p className="text-lead mt-4 max-w-2xl">{p.subtitle}</p>
          <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4 border-t border-current/20 pt-6 text-sm">
            <div>
              <dt className="text-eyebrow">Role</dt>
              <dd className="mt-1">{p.meta.role}</dd>
            </div>
            <div>
              <dt className="text-eyebrow">Duration</dt>
              <dd className="mt-1">{p.meta.duration}</dd>
            </div>
            <div>
              <dt className="text-eyebrow">Tools</dt>
              <dd className="mt-1 flex flex-wrap gap-2">
                {p.meta.tools.map((t) => (
                  <span key={t} className="rounded-full border border-current/25 px-2.5 py-0.5 text-xs">
                    {t}
                  </span>
                ))}
              </dd>
            </div>
          </dl>
        </motion.div>
      </div>
    </section>
  );
}
