"use client";

import { useMemo } from "react";
import { Canvas } from "@react-three/fiber";
import { PerspectiveCamera, View } from "@react-three/drei";
import { projects } from "@/data/projects";
import { workStore } from "@/components/work/workStore";
import { Logo } from "./logos";
import { StudioLights } from "./SceneCanvas";
import { TickerDriver } from "./TickerDriver";

/**
 * Un seul canvas fixe pour toutes les vignettes de My Work : chaque logo est rendu
 * dans une <View> qui suit l'emplacement DOM de sa carte.
 */
export default function WorkScene({ lite, onReady }: { lite: boolean; onReady?: () => void }) {
  const tracks = useMemo(
    () =>
      projects.map((p) => ({
        get current() {
          return workStore.slots.get(p.slug) ?? null;
        },
      })) as unknown as React.RefObject<HTMLElement>[],
    [],
  );

  return (
    <Canvas
      aria-hidden
      frameloop="never"
      dpr={lite ? [1, 1.25] : [1, 1.5]}
      gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
      style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 20 }}
      onCreated={() => onReady?.()}
    >
      <TickerDriver />
      {projects.map((p, i) => (
        <View key={p.slug} track={tracks[i]}>
          <PerspectiveCamera makeDefault position={[0, 0, 6.4]} fov={35} />
          <StudioLights />
          <Logo
            logo={p.logo}
            palette={p.color}
            state={{ current: workStore.states[p.slug] }}
            lite={lite}
            parallax={false}
          />
        </View>
      ))}
    </Canvas>
  );
}
