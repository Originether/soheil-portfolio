"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Center, Text3D } from "@react-three/drei";
import type { Group } from "three";
import { damp } from "@/lib/utils";
import type { LogoProps } from "./types";

export const SS_FONT_URL = "/fonts/ss-display.typeface.json";

/**
 * Logo personnel : initiales « SS » extrudées et biseautées, en métal doux.
 * Rotation lente + rotation liée au scroll.
 */
export function LogoSS({ palette, state, lite }: LogoProps) {
  const group = useRef<Group>(null);
  const sm = useRef({ progress: 0 });

  useFrame((s, dt) => {
    const g = group.current;
    if (!g) return;
    sm.current.progress = damp(sm.current.progress, state.current.progress, 5, dt);
    const t = s.clock.elapsedTime;
    g.rotation.y = Math.sin(t * 0.35) * 0.45 + sm.current.progress * Math.PI * 1.25;
    g.rotation.x = Math.sin(t * 0.5) * 0.08 + sm.current.progress * 0.3;
  });

  return (
    <group ref={group} scale={1.05}>
      <Center>
        <Text3D
          font={SS_FONT_URL}
          size={1.35}
          height={0.34}
          curveSegments={lite ? 5 : 12}
          bevelEnabled
          bevelThickness={0.06}
          bevelSize={0.035}
          bevelSegments={lite ? 2 : 5}
          letterSpacing={-0.08}
        >
          SS
          <meshPhysicalMaterial
            color={palette.base}
            metalness={0.9}
            roughness={0.24}
            clearcoat={1}
            clearcoatRoughness={0.12}
            emissive={palette.accent}
            emissiveIntensity={0.06}
            transparent
          />
        </Text3D>
      </Center>
    </group>
  );
}
