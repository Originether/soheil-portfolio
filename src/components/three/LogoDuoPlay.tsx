"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, Mesh } from "three";
import { damp } from "@/lib/utils";
import type { LogoPalette, LogoProps } from "./types";

function Paddle({ palette, side }: { palette: LogoPalette; side: 1 | -1 }) {
  return (
    <group>
      {/* Palette (disque légèrement épais) */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.52, 0.52, 0.06, 48]} />
        <meshPhysicalMaterial color={palette.accent} metalness={0.35} roughness={0.35} clearcoat={1} transparent />
      </mesh>
      {/* Liseré */}
      <mesh rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.53, 0.025, 10, 64]} />
        <meshStandardMaterial color={palette.base} metalness={0.8} roughness={0.25} transparent />
      </mesh>
      {/* Manche */}
      <mesh position={[side * 0.02, -0.72, 0]}>
        <boxGeometry args={[0.09, 0.46, 0.14]} />
        <meshPhysicalMaterial color={palette.deep} metalness={0.5} roughness={0.4} clearcoat={0.6} transparent />
      </mesh>
    </group>
  );
}

/** Onde triangulaire 0 → 1 → 0 sur une période de 2. */
const tri = (x: number) => {
  const m = ((x % 2) + 2) % 2;
  return m < 1 ? m : 2 - m;
};

/**
 * Duo Play (ping-pong) : deux raquettes stylisées face à face, une balle en arc.
 * Le scroll fait avancer l'échange (en plus d'un échange lent au repos).
 */
export function LogoDuoPlay({ palette, state }: LogoProps) {
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const ball = useRef<Mesh>(null);
  const shadow = useRef<Mesh>(null);
  const sm = useRef({ progress: 0 });

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    sm.current.progress = damp(sm.current.progress, state.current.progress, 4, dt);
    const phase = t * 0.55 + sm.current.progress * 4 + state.current.hover * t * 0.4;
    const k = tri(phase); // 0 = raquette gauche, 1 = raquette droite
    const x = -1.05 + k * 2.1;
    const arc = Math.sin(k * Math.PI);
    if (ball.current) {
      ball.current.position.set(x, -0.05 + arc * 0.75, Math.sin(k * Math.PI) * 0.15);
    }
    if (shadow.current) {
      shadow.current.position.x = x;
      shadow.current.scale.setScalar(0.6 + (1 - arc) * 0.5);
    }
    // Les raquettes « frappent » quand la balle arrive
    const hitL = Math.exp(-k * 9);
    const hitR = Math.exp(-(1 - k) * 9);
    if (left.current) {
      left.current.rotation.z = 0.35 - hitL * 0.35;
      left.current.rotation.y = 0.5 + hitL * 0.25;
    }
    if (right.current) {
      right.current.rotation.z = -0.35 + hitR * 0.35;
      right.current.rotation.y = -0.5 - hitR * 0.25;
    }
  });

  return (
    <group scale={0.95} rotation={[0.15, 0, 0]}>
      <group position={[-1.45, 0.05, 0]}>
        <group ref={left}>
          <Paddle palette={palette} side={-1} />
        </group>
      </group>
      <group position={[1.45, 0.05, 0]}>
        <group ref={right}>
          <Paddle palette={palette} side={1} />
        </group>
      </group>
      <mesh ref={ball}>
        <sphereGeometry args={[0.1, 32, 32]} />
        <meshPhysicalMaterial color="#fffaf0" emissive={palette.accent} emissiveIntensity={0.45} roughness={0.25} clearcoat={1} transparent />
      </mesh>
      {/* Filet */}
      <mesh position={[0, -0.55, 0]}>
        <boxGeometry args={[0.015, 0.42, 1.2]} />
        <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={0.5} transparent opacity={0.6} />
      </mesh>
      {/* Plan de table */}
      <mesh position={[0, -0.78, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.2, 1.3]} />
        <meshStandardMaterial color={palette.base} metalness={0.3} roughness={0.5} transparent opacity={0.55} />
      </mesh>
      <mesh ref={shadow} position={[0, -0.77, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.11, 24]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.35} />
      </mesh>
    </group>
  );
}
