"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Object3D, Quaternion, Euler, type Group, type InstancedMesh } from "three";
import { RoundedBoxGeometry } from "@react-three/drei";
import { clamp, damp, seeded, smoothstep } from "@/lib/utils";
import type { LogoProps } from "./types";

type Cell = {
  blob: [number, number, number];
  grid: [number, number, number];
  rot: Quaternion;
  phase: number;
};

/** Positions de départ (forme organique) et d'arrivée (structure modulaire). */
function buildCells(n: number): Cell[] {
  const rnd = seeded(99);
  const total = n * n * n;
  const golden = Math.PI * (3 - Math.sqrt(5));
  const spacing = 0.42;
  const off = ((n - 1) * spacing) / 2;
  const cells: Cell[] = [];
  for (let i = 0; i < total; i++) {
    const gx = i % n;
    const gy = Math.floor(i / n) % n;
    const gz = Math.floor(i / (n * n));
    // Forme organique : sphère déformée (goutte asymétrique)
    const y = 1 - (i / (total - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const wob = 1 + 0.18 * Math.sin(th * 2.3) + 0.12 * Math.cos(y * 4.1);
    cells.push({
      blob: [Math.cos(th) * r * 0.95 * wob, y * 0.82 * wob + (y < 0 ? y * 0.15 : 0), Math.sin(th) * r * 0.95 * wob],
      grid: [gx * spacing - off, gy * spacing - off, gz * spacing - off],
      rot: new Quaternion().setFromEuler(new Euler(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI)),
      phase: rnd(),
    });
  }
  return cells;
}

/**
 * frog design (stage) : forme originale évoquant le « bond » et la créativité.
 * Une masse organique saute, se contracte puis se recompose en structure modulaire.
 * (Aucune reprise du logo officiel de frog design.)
 */
export function LogoFrog({ palette, state, lite }: LogoProps) {
  const n = lite ? 3 : 4;
  const cells = useMemo(() => buildCells(n), [n]);
  const inst = useRef<InstancedMesh>(null);
  const group = useRef<Group>(null);
  const sm = useRef({ progress: 0 });
  const tmp = useMemo(
    () => ({ o: new Object3D(), q: new Quaternion(), id: new Quaternion() }),
    [],
  );

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const st = sm.current;
    st.progress = damp(st.progress, state.current.progress, 4, dt);
    // Morphing : oscillation lente + scroll + survol
    const idle = (Math.sin(t * 0.45) + 1) / 2;
    const morph = clamp(idle * 0.55 + st.progress * 0.9 + state.current.hover * 0.5);

    const m = inst.current;
    if (m) {
      cells.forEach((c, i) => {
        const k = smoothstep(clamp(morph * 1.4 - c.phase * 0.4));
        tmp.o.position.set(
          c.blob[0] + (c.grid[0] - c.blob[0]) * k,
          c.blob[1] + (c.grid[1] - c.blob[1]) * k,
          c.blob[2] + (c.grid[2] - c.blob[2]) * k,
        );
        tmp.q.copy(c.rot).slerp(tmp.id, k);
        tmp.o.quaternion.copy(tmp.q);
        const sc = (0.2 + 0.12 * (1 - k)) * (lite ? 1.25 : 1);
        tmp.o.scale.set(sc, sc * (1 - 0.35 * (1 - k)), sc);
        tmp.o.updateMatrix();
        m.setMatrixAt(i, tmp.o.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    }

    // Le « bond » : saut périodique avec écrasement / étirement
    const g = group.current;
    if (g) {
      const hop = (t * 0.5) % 1;
      const air = hop < 0.55 ? Math.sin((hop / 0.55) * Math.PI) : 0;
      const squash = hop >= 0.55 ? Math.sin(((hop - 0.55) / 0.45) * Math.PI) * 0.12 : 0;
      g.position.y = air * 0.32 - 0.1;
      g.scale.set(1 + squash, 1 - squash + air * 0.06, 1 + squash);
      g.rotation.y = t * 0.2 + st.progress * 1.5;
      g.rotation.x = 0.25 + air * 0.15;
    }
  });

  return (
    <group ref={group} scale={0.95}>
      <instancedMesh ref={inst} args={[undefined, undefined, cells.length]}>
        <RoundedBoxGeometry args={[1, 1, 1]} radius={0.18} smoothness={lite ? 2 : 4} />
        <meshPhysicalMaterial
          color={palette.accent}
          metalness={0.35}
          roughness={0.28}
          clearcoat={1}
          clearcoatRoughness={0.2}
          emissive={palette.base}
          emissiveIntensity={0.35}
          transparent
        />
      </instancedMesh>
    </group>
  );
}
