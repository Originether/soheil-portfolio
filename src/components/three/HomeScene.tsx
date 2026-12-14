"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { projects, type LogoKey } from "@/data/projects";
import { homeStore } from "@/components/home/homeStore";
import { clamp, smoothstep } from "@/lib/utils";
import { Logo } from "./logos";
import { StudioLights } from "./SceneCanvas";
import { TickerDriver } from "./TickerDriver";
import { placeOnElement } from "./anchor";
import { SS_PALETTE, type LogoPalette, type LogoState } from "./types";

type AnchoredProps = { logo: LogoKey; palette: LogoPalette; index?: number; lite: boolean };

/**
 * Un logo ancré sur un emplacement DOM (`data-anchor`), dont la présence et la
 * progression sont calculées à partir du homeStore (scroll).
 */
function AnchoredLogo({ logo, palette, index, lite }: AnchoredProps) {
  const anchor = useRef<Group>(null);
  const el = useRef<Element | null>(null);
  const state = useRef<LogoState>({ presence: 0, progress: 0, hover: 0 });
  const selector = index === undefined ? '[data-anchor="hero"]' : `[data-anchor="project-${index}"]`;

  useFrame((s) => {
    const g = anchor.current;
    if (!g) return;
    if (!el.current || !el.current.isConnected) el.current = document.querySelector(selector);
    const r = placeOnElement(g, el.current, s);
    const st = state.current;
    if (!r) {
      st.presence = 0;
      return;
    }
    const vh = s.size.height;
    const onScreen = r.bottom > -50 && r.top < vh + 50;
    if (index === undefined) {
      st.presence = onScreen ? clamp(1 - homeStore.heroOut * 1.4) : 0;
      st.progress = homeStore.heroOut;
    } else if (homeStore.pinned) {
      // Plateau autour du projet actif, crossfade court entre deux projets.
      const near = smoothstep(1 - (Math.abs(homeStore.f - index) - 0.12) / 0.42);
      st.presence = onScreen ? near * homeStore.enter * (1 - homeStore.leave) : 0;
      st.progress = clamp(homeStore.f - index + 0.5);
    } else {
      st.presence = onScreen ? 1 : 0;
      st.progress = clamp((vh - r.top) / (vh + r.height));
    }
  });

  return (
    <group ref={anchor}>
      <Logo logo={logo} palette={palette} state={state} lite={lite} parallax={!lite} />
    </group>
  );
}

/**
 * Rien à dessiner une fois le hero et la section projets sortis de l'écran.
 * On continue ~1 s après, le temps que les logos finissent de se dissoudre.
 */
let lastActive = 0;
const homeNeedsRender = () => {
  const now = performance.now();
  if (homeStore.heroOut < 1 || homeStore.leave < 1) lastActive = now;
  return now - lastActive < 1000;
};

/**
 * Canvas UNIQUE de l'accueil (fixe, plein écran, sans interaction) : le logo SS et
 * les 5 logos projets partagent la même scène et s'échangent selon le scroll.
 */
export default function HomeScene({ lite, onReady }: { lite: boolean; onReady?: () => void }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[5]">
      <Canvas
        frameloop="never"
        dpr={lite ? [1, 1.25] : [1, 1.5]}
        gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 10], fov: 30 }}
        onCreated={() => onReady?.()}
      >
        <TickerDriver shouldRender={homeNeedsRender} />
        <StudioLights />
        <AnchoredLogo logo="ss" palette={SS_PALETTE} lite={lite} />
        {projects.map((p, i) => (
          <AnchoredLogo key={p.slug} logo={p.logo} palette={p.color} index={i} lite={lite} />
        ))}
      </Canvas>
    </div>
  );
}
