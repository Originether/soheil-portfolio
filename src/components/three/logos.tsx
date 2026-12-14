"use client";

import { Suspense } from "react";
import type { LogoKey } from "@/data/projects";
import type { LogoProps } from "./types";
import { LogoRig } from "./LogoRig";
import { LogoSS } from "./LogoSS";
import { LogoLimbo } from "./LogoLimbo";
import { LogoDuoPlay } from "./LogoDuoPlay";
import { LogoCyberpunk } from "./LogoCyberpunk";
import { LogoPRP } from "./LogoPRP";
import { LogoFrog } from "./LogoFrog";

export const LOGO_COMPONENTS: Record<LogoKey, (p: LogoProps) => React.ReactNode> = {
  ss: LogoSS,
  limbo: LogoLimbo,
  "duo-play": LogoDuoPlay,
  cyberpunk: LogoCyberpunk,
  prp: LogoPRP,
  frog: LogoFrog,
};

/** Un logo prêt à l'emploi dans une scène (rig de présence + parallaxe inclus). */
export function Logo({ logo, parallax = true, ...props }: LogoProps & { logo: LogoKey; parallax?: boolean }) {
  const Component = LOGO_COMPONENTS[logo];
  return (
    <LogoRig state={props.state} parallax={parallax}>
      <Suspense fallback={null}>
        <Component {...props} />
      </Suspense>
    </LogoRig>
  );
}
