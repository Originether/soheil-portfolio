"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Color, Object3D, type Group, type InstancedMesh, type Mesh, type MeshStandardMaterial } from "three";
import { damp, seeded } from "@/lib/utils";
import type { LogoProps } from "./types";

const RINGS = 5;

/**
 * Limbo (apnée) : une goutte descend lentement à travers des anneaux concentriques
 * (ondes de surface) pendant que de fines bulles remontent. Calme, profondeur, souffle retenu.
 */
export function LogoLimbo({ palette, state, lite }: LogoProps) {
  const bubbleCount = lite ? 14 : 32;
  const drop = useRef<Mesh>(null);
  const rings = useRef<Group>(null);
  const bubbles = useRef<InstancedMesh>(null);
  const sm = useRef({ progress: 0 });
  const dummy = useMemo(() => new Object3D(), []);
  const accent = useMemo(() => new Color(palette.accent), [palette.accent]);

  const seeds = useMemo(() => {
    const rnd = seeded(7);
    return Array.from({ length: bubbleCount }, () => ({
      x: (rnd() - 0.5) * 1.6,
      z: (rnd() - 0.5) * 1.2,
      speed: 0.18 + rnd() * 0.35,
      offset: rnd() * 10,
      size: 0.018 + rnd() * 0.04,
      wobble: rnd() * Math.PI * 2,
    }));
  }, [bubbleCount]);

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    sm.current.progress = damp(sm.current.progress, state.current.progress, 4, dt);
    const p = sm.current.progress;

    // La goutte descend (boucle lente + scroll) entre y = 1.25 et y = -1.25
    const cycle = (t * 0.07 + p * 0.85) % 1;
    const y = 1.25 - cycle * 2.5;
    if (drop.current) {
      drop.current.position.y = y;
      const stretch = 1 + Math.sin(t * 2) * 0.03;
      drop.current.scale.set(1 / Math.sqrt(stretch), stretch * 1.08, 1 / Math.sqrt(stretch));
    }

    // Les anneaux ondulent lorsque la goutte les traverse
    if (rings.current) {
      rings.current.children.forEach((ring, i) => {
        const ry = 0.95 - i * 0.48;
        const d = Math.abs(y - ry);
        const pulse = Math.exp(-d * 6);
        const base = 0.55 + i * 0.16;
        ring.scale.setScalar(base * (1 + pulse * 0.28) + Math.sin(t * 0.8 + i) * 0.015);
        ring.position.y = ry;
        const mat = (ring as Mesh).material as MeshStandardMaterial;
        mat.emissiveIntensity = 0.25 + pulse * 1.4;
      });
      rings.current.rotation.y = t * 0.08;
    }

    // Bulles qui remontent
    const b = bubbles.current;
    if (b) {
      seeds.forEach((sd, i) => {
        const life = (t * sd.speed + sd.offset) % 2.8;
        dummy.position.set(sd.x + Math.sin(t * 1.3 + sd.wobble) * 0.06, -1.4 + life, sd.z);
        const fade = Math.min(1, life * 2) * Math.min(1, (2.8 - life) * 2);
        dummy.scale.setScalar(sd.size * (0.6 + fade * 0.6) * 10);
        dummy.updateMatrix();
        b.setMatrixAt(i, dummy.matrix);
      });
      b.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group scale={0.95} rotation={[0.42, 0, 0]}>
      <mesh ref={drop}>
        <sphereGeometry args={[0.26, lite ? 24 : 48, lite ? 24 : 48]} />
        <meshPhysicalMaterial
          color={palette.accent}
          metalness={0.1}
          roughness={0.05}
          transmission={lite ? 0 : 0.6}
          thickness={0.6}
          ior={1.33}
          clearcoat={1}
          emissive={accent}
          emissiveIntensity={0.35}
          transparent
        />
      </mesh>
      <group ref={rings}>
        {Array.from({ length: RINGS }, (_, i) => (
          <mesh key={i} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1, 0.012 + i * 0.002, 8, lite ? 64 : 128]} />
            <meshStandardMaterial
              color={palette.accent}
              emissive={palette.accent}
              emissiveIntensity={0.3}
              metalness={0.6}
              roughness={0.3}
              transparent
              opacity={0.95 - i * 0.12}
            />
          </mesh>
        ))}
      </group>
      <instancedMesh ref={bubbles} args={[undefined, undefined, bubbleCount]}>
        <sphereGeometry args={[0.1, 10, 10]} />
        <meshStandardMaterial color="#ffffff" emissive={palette.accent} emissiveIntensity={0.6} transparent opacity={0.7} />
      </instancedMesh>
    </group>
  );
}
