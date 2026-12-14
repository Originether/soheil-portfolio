"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Material, Mesh, ShaderMaterial } from "three";
import { pointer } from "@/lib/pointer";
import { damp } from "@/lib/utils";
import type { LogoStateRef } from "./types";

type Props = {
  state: LogoStateRef;
  children: React.ReactNode;
  /** Parallaxe souris (desktop). */
  parallax?: boolean;
  /** Animation idle (flottement). */
  idle?: boolean;
};

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Enveloppe commune à tous les logos :
 *  - présence (entrée/sortie) : échelle + rotation + opacité (dissolution)
 *  - flottement idle + parallaxe au pointeur
 */
export function LogoRig({ state, children, parallax = true, idle = true }: Props) {
  const outer = useRef<Group>(null);
  const inner = useRef<Group>(null);
  const smooth = useRef({ presence: -1, applied: -1 });

  useFrame((s, dt) => {
    const g = outer.current;
    const i = inner.current;
    if (!g || !i) return;
    const sm = smooth.current;
    const target = state.current.presence;
    sm.presence = sm.presence < 0 ? target : damp(sm.presence, target, 7, Math.min(dt, 0.05));
    const p = sm.presence;
    const e = easeOut(p);

    g.visible = p > 0.004;
    if (!g.visible) return;
    g.scale.setScalar(0.55 + 0.45 * e);
    g.rotation.y = (1 - e) * -1.4;
    g.rotation.z = (1 - e) * 0.35;

    const t = s.clock.elapsedTime;
    if (idle) i.position.y = Math.sin(t * 0.9) * 0.06;
    if (parallax && pointer.active) {
      i.rotation.x = damp(i.rotation.x, -pointer.y * 0.22, 3, dt);
      i.rotation.y = damp(i.rotation.y, pointer.x * 0.32, 3, dt);
    }

    // Opacité (dissolution) — appliquée seulement si elle change.
    if (Math.abs(sm.applied - p) > 0.002) {
      sm.applied = p;
      g.traverse((o) => {
        const mat = (o as Mesh).material as Material | Material[] | undefined;
        if (!mat) return;
        const list = Array.isArray(mat) ? mat : [mat];
        for (const m of list) {
          const base = (m.userData.baseOpacity ??= m.opacity) as number;
          const sh = m as ShaderMaterial;
          if (sh.uniforms?.uOpacity) sh.uniforms.uOpacity.value = base * p;
          else m.opacity = base * p;
        }
      });
    }
  });

  return (
    <group ref={outer}>
      <group ref={inner}>{children}</group>
    </group>
  );
}
