"use client";

import type { LogoKey } from "@/data/projects";
import { SceneCanvas } from "./SceneCanvas";
import { Logo } from "./logos";
import type { LogoPalette, LogoStateRef } from "./types";

type Props = {
  logo: LogoKey;
  palette: LogoPalette;
  state: LogoStateRef;
  lite?: boolean;
  onReady?: () => void;
};

/** Canvas autonome affichant un seul logo (hero projet, À propos). */
export default function SingleLogoScene({ logo, palette, state, lite, onReady }: Props) {
  return (
    <SceneCanvas lite={lite} onCreated={() => onReady?.()}>
      <group scale={1.05}>
        <Logo logo={logo} palette={palette} state={state} lite={lite} parallax={!lite} />
      </group>
    </SceneCanvas>
  );
}
