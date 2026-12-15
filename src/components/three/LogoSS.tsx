"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Center, Text3D } from "@react-three/drei";
import { AdditiveBlending, type Group, type Mesh } from "three";
import { damp } from "@/lib/utils";
import type { LogoPalette, LogoProps } from "./types";

/** Glyphe « S » (dérivé de Raleway ExtraBold, comme les titres du site). */
export const SS_FONT_URL = "/fonts/ss-monogram.typeface.json";

const SIZE = 1.5;
/** Écart horizontal entre les deux S (au repos). */
const GAP = 0.46;
/** Décalage en profondeur : un S devant, l'autre derrière. */
const DEPTH = 0.22;
/** Toutes les CYCLE secondes, un S fait une vrille complète (en alternance). */
const CYCLE = 6.5;
const SPIN = 0.2; // part du cycle consacrée à la vrille

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Rotation de la vrille du S `which` (0 ou 1) à l'instant t. */
function spinAt(t: number, which: number) {
  const n = Math.floor(t / CYCLE);
  if (n % 2 !== which) return 0;
  const k = (t - n * CYCLE) / (CYCLE * SPIN);
  return k >= 1 ? 0 : easeInOut(k) * Math.PI * 2;
}

function Letter({ lite, front, palette }: { lite?: boolean; front: boolean; palette: LogoPalette }) {
  return (
    <Center>
      <Text3D
        font={SS_FONT_URL}
        size={SIZE}
        height={0.3}
        curveSegments={lite ? 6 : 14}
        bevelEnabled
        bevelThickness={0.05}
        bevelSize={0.028}
        bevelSegments={lite ? 2 : 6}
      >
        S
        {front ? (
          // Nacre irisée : la teinte glisse du rose au bleu selon l'angle.
          <meshPhysicalMaterial
            color={palette.base}
            metalness={0.25}
            roughness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.05}
            iridescence={1}
            iridescenceIOR={1.4}
            iridescenceThicknessMinimum={180}
            iridescenceThicknessMaximum={720}
            envMapIntensity={1.5}
            transparent
          />
        ) : (
          // Chrome teinté (accent) : contraste net avec la nacre.
          <meshPhysicalMaterial
            color={palette.accent}
            metalness={1}
            roughness={0.2}
            clearcoat={0.6}
            clearcoatRoughness={0.2}
            emissive={palette.accent}
            emissiveIntensity={0.12}
            envMapIntensity={1.3}
            transparent
          />
        )}
      </Text3D>
    </Center>
  );
}

/**
 * Logo personnel : deux « S » extrudés, l'un en nacre irisée devant, l'autre
 * en chrome teinté derrière. Ils gravitent l'un autour de l'autre, vrillent
 * à tour de rôle et sont entourés d'anneaux orbitaux. Le scroll les écarte
 * et les fait pivoter.
 */
export function LogoSS({ palette, state, lite }: LogoProps) {
  const root = useRef<Group>(null);
  const a = useRef<Group>(null);
  const b = useRef<Group>(null);
  const ring1 = useRef<Mesh>(null);
  const ring2 = useRef<Group>(null);
  const sm = useRef({ progress: 0 });

  useFrame((s, dt) => {
    const g = root.current;
    if (!g || !a.current || !b.current) return;
    const p = (sm.current.progress = damp(sm.current.progress, state.current.progress, 5, dt));
    const t = s.clock.elapsedTime;

    // Ensemble : léger balancement + rotation liée au scroll.
    g.rotation.y = Math.sin(t * 0.32) * 0.28 + p * Math.PI * 0.9;
    g.rotation.x = Math.sin(t * 0.45) * 0.06 + p * 0.25;

    // Les deux S orbitent sur une petite ellipse, en opposition de phase.
    const gap = GAP + p * 0.45;
    const w = t * 0.9;
    a.current.position.set(-gap + Math.sin(w) * 0.05, 0.06 + Math.cos(w * 0.7) * 0.05, DEPTH + Math.cos(w) * 0.12);
    b.current.position.set(gap - Math.sin(w) * 0.05, -0.06 - Math.cos(w * 0.7) * 0.05, -DEPTH - Math.cos(w) * 0.12);
    a.current.rotation.y = Math.sin(t * 0.7) * 0.22 + spinAt(t, 0) - p * 0.6;
    b.current.rotation.y = -Math.sin(t * 0.7 + 0.6) * 0.22 + spinAt(t, 1) + p * 0.6;
    a.current.rotation.z = Math.sin(t * 0.5) * 0.05;
    b.current.rotation.z = -Math.sin(t * 0.5) * 0.05;

    if (ring1.current) ring1.current.rotation.z = t * 0.35;
    if (ring2.current) ring2.current.rotation.z = -t * 0.5 - p * 2;
  });

  return (
    <group ref={root} scale={1.02}>
      <group ref={b}>
        <Letter lite={lite} front={false} palette={palette} />
      </group>
      <group ref={a}>
        <Letter lite={lite} front palette={palette} />
      </group>

      {/* Anneau principal, presque horizontal, qui passe devant et derrière les lettres */}
      <group rotation={[1.22, 0.18, 0]}>
        <mesh ref={ring1}>
          <torusGeometry args={[1.42, 0.011, 8, lite ? 96 : 180]} />
          <meshBasicMaterial color={palette.accent} transparent opacity={0.75} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>

      {/* Second anneau incliné, avec deux satellites */}
      {!lite && (
        <group rotation={[0.35, -0.6, 0]}>
          <group ref={ring2}>
            <mesh>
              <torusGeometry args={[1.18, 0.006, 6, 160]} />
              <meshBasicMaterial color={palette.base} transparent opacity={0.45} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
            <mesh position={[1.18, 0, 0]}>
              <sphereGeometry args={[0.05, 16, 16]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.95} toneMapped={false} />
            </mesh>
            <mesh position={[-1.18 * Math.cos(0.9), -1.18 * Math.sin(0.9), 0]}>
              <sphereGeometry args={[0.032, 12, 12]} />
              <meshBasicMaterial color={palette.accent} transparent opacity={0.95} toneMapped={false} />
            </mesh>
          </group>
        </group>
      )}
    </group>
  );
}
