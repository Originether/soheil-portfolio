"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import { useMotionValueEvent, useScroll } from "framer-motion";
import type { LogoKey } from "@/data/projects";
import { useCan3D } from "@/hooks/useCan3D";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useDeferredMount } from "@/hooks/useDeferredMount";
import { cn } from "@/lib/utils";
import { LogoFallback } from "./LogoFallback";
import type { LogoPalette, LogoState } from "./types";

const SingleLogoScene = dynamic(() => import("./SingleLogoScene"), { ssr: false });

type Props = {
  logo: LogoKey;
  palette: LogoPalette;
  /** Libellé accessible (ex. « Logo 3D du projet Limbo »). */
  title: string;
  className?: string;
  /** La progression du logo suit le scroll de cet élément (sinon : de lui-même). */
  scrollTarget?: React.RefObject<HTMLElement | null>;
};

/**
 * Logo 3D autonome, chargé à la demande (ssr:false). Fallback SVG statique si
 * WebGL est indisponible ou si l'utilisateur préfère réduire les animations.
 */
export function Logo3D({ logo, palette, title, className, scrollTarget }: Props) {
  const can3D = useCan3D();
  const lite = !useMediaQuery("(min-width: 768px)", true);
  const mount3D = useDeferredMount(can3D);
  const [ready, setReady] = useState(false);
  const self = useRef<HTMLDivElement>(null);
  const state = useRef<LogoState>({ presence: 1, progress: 0, hover: 0 });
  const { scrollYProgress } = useScroll({ target: scrollTarget ?? self, offset: ["start start", "end start"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    state.current.progress = v;
  });

  return (
    <div ref={self} role="img" aria-label={title} className={cn("relative", className)}>
      <div
        className={cn(
          "absolute inset-0 flex items-center justify-center p-[12%] transition-opacity duration-700",
          mount3D && ready ? "opacity-0" : "opacity-100",
        )}
      >
        <LogoFallback logo={logo} palette={palette} />
      </div>
      {mount3D && (
        <div className={cn("absolute inset-0 transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}>
          <SingleLogoScene logo={logo} palette={palette} state={state} lite={lite} onReady={() => setReady(true)} />
        </div>
      )}
    </div>
  );
}
