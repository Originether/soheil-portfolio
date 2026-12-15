"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { projects, projectCssVars, type Project } from "@/data/projects";
import { useCan3D } from "@/hooks/useCan3D";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useDeferredMount } from "@/hooks/useDeferredMount";
import { cn, pad2 } from "@/lib/utils";
import { TLink } from "@/components/layout/PageTransition";
import { ProjectGradient } from "@/components/ui/ProjectGradient";
import { projectGradientCss } from "@/lib/projectGradient";
import { LogoFallback } from "@/components/three/LogoFallback";
import { Tag } from "@/components/ui/Tag";
import { Reveal } from "@/components/ui/Reveal";
import { workStore } from "./workStore";

const WorkScene = dynamic(() => import("@/components/three/WorkScene"), { ssr: false });

function Card({ project: p, index, feature, showFallback }: { project: Project; index: number; feature: boolean; showFallback: boolean }) {
  const slot = useCallback(
    (el: HTMLDivElement | null) => {
      if (el) workStore.slots.set(p.slug, el);
      else workStore.slots.delete(p.slug);
    },
    [p.slug],
  );
  const hover = (v: number) => () => {
    workStore.states[p.slug].hover = v;
    workStore.states[p.slug].progress = v;
  };

  return (
    <TLink
      href={`/work/${p.slug}`}
      data-project
      data-cursor="Open"
      expandFromSelf
      transitionColor={projectGradientCss(p.color)}
      transitionLabel={p.title}
      onPointerEnter={hover(1)}
      onPointerLeave={hover(0)}
      onFocus={hover(1)}
      onBlur={hover(0)}
      style={projectCssVars(p)}
      className={cn(
        "group relative isolate flex flex-col overflow-hidden rounded-3xl border border-line bg-bg-elev p-6 transition-[color,border-color,transform] duration-500 hover:border-transparent hover:text-stage-ink focus-visible:text-stage-ink md:p-8",
        feature ? "min-h-[30rem] md:min-h-[34rem] lg:flex-row lg:items-end" : "min-h-[30rem]",
      )}
    >
      {/* Fond couleur projet au survol */}
      <span
        aria-hidden
        className="absolute inset-0 -z-10 scale-[1.02] opacity-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <ProjectGradient color={p.color} pattern={p.logo} shade="bottom" />
      </span>
      <div className={cn("flex items-start justify-between gap-4", feature && "lg:absolute lg:inset-x-8 lg:top-8")}>
        <span className="text-eyebrow flex items-center gap-3">
          <span aria-hidden className="size-2.5 rounded-full" style={{ background: p.color.accent }} />
          {pad2(index + 1)} — {p.year}
        </span>
        <span
          aria-hidden
          className="grid size-11 place-items-center rounded-full border border-current/25 transition-transform duration-500 group-hover:rotate-[-45deg]"
        >
          →
        </span>
      </div>

      {/* Emplacement du logo (rendu par le canvas partagé) */}
      <div
        className={cn(
          "pointer-events-none mx-auto my-6 aspect-square w-[min(70%,18rem)]",
          feature && "lg:order-2 lg:my-0 lg:ml-auto lg:mr-6 lg:w-[22rem]",
        )}
      >
        <div ref={slot} className="relative h-full w-full">
          <span
            aria-hidden
            className="absolute -inset-[15%] rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--p-accent)_22%,transparent),transparent)] transition-opacity duration-700 group-hover:opacity-0"
          />
          {showFallback && (
            <div className="absolute inset-0 p-[10%] transition-transform duration-700 group-hover:scale-105">
              <LogoFallback logo={p.logo} palette={p.color} />
            </div>
          )}
        </div>
      </div>

      <div className={cn("mt-auto", feature && "lg:order-1 lg:max-w-xl")}>
        <h2 className={cn(feature ? "text-display-lg" : "text-display-md")}>{p.title}</h2>
        <p className="mt-2 text-lead">{p.subtitle}</p>
        <p className="mt-4 max-w-md text-sm text-fg-muted transition-colors duration-500 group-hover:text-current group-focus-visible:text-current">{p.summary}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Tag>{p.meta.role}</Tag>
          <Tag>{p.meta.duration}</Tag>
        </div>
      </div>
    </TLink>
  );
}

export function WorkGrid() {
  const can3D = useCan3D();
  const lite = !useMediaQuery("(min-width: 768px)", true);
  const mount3D = useDeferredMount(can3D);
  const [ready, setReady] = useState(false);
  const showFallback = !(mount3D && ready);

  return (
    <>
      {mount3D && <WorkScene lite={lite} onReady={() => setReady(true)} />}
      <ul className="grid gap-5 md:grid-cols-2 md:gap-6">
        {projects.map((p, i) => (
          <li key={p.slug} className={i === 0 ? "md:col-span-2" : undefined}>
            <Reveal delay={(i % 2) * 0.08}>
              <Card project={p} index={i} feature={i === 0} showFallback={showFallback} />
            </Reveal>
          </li>
        ))}
      </ul>
    </>
  );
}
