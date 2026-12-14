"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Euler, Quaternion, Vector3, type Group } from "three";
import { introConfig } from "@/config/intro";
import { cards as allCards } from "@/data/cards";
import { introClock } from "@/lib/intro";
import { clamp, lerp, seeded, smoothstep } from "@/lib/utils";
import { PlayingCard3D } from "@/components/cards/PlayingCard3D";
import type { LogoShape } from "./logoShape";

/** Dimensions de la zone centrale en unités monde (calculées par IntroScene). */
export type IntroLayout = {
  ready: boolean;
  cx: number;
  cy: number;
  width: number;
  height: number;
  /** Petite dimension de la zone. */
  unit: number;
  /** Zone plus haute que large (mobile portrait). */
  narrow: boolean;
  /** Unités SVG → unités monde pour le logo. */
  logoScale: number;
  shape: LogoShape | null;
};

/** Mise en page partagée de la scène d'intro (une seule intro à la fois), mise à jour au redimensionnement. */
export const introLayout: IntroLayout = {
  ready: false,
  cx: 0,
  cy: 0,
  width: 1,
  height: 1,
  unit: 1,
  narrow: false,
  logoScale: 1,
  shape: null,
};

const { ORBIT, LOGO } = introConfig;

const easeInOutCubic = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

type Orbit = {
  u: Vector3;
  v: Vector3;
  radius: number;
  speed: number;
  phase: number;
  spin: number;
  spinPhase: number;
  tilt: number;
  wobble: number;
  jitter: number;
};

/** Orbites déterministes (graine fixe), réparties pour un essaim équilibré. */
function buildOrbits(n: number): Orbit[] {
  const rand = seeded(ORBIT.SEED);
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: n }, (_, i) => {
    // Normales des plans d'orbite réparties sur une sphère de Fibonacci (+ léger bruit).
    const y = 1 - ((i + 0.5) / n) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i + rand() * 0.4;
    const normal = new Vector3(Math.cos(th) * r, y, Math.sin(th) * r).normalize();
    const helper = Math.abs(normal.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0);
    const u = new Vector3().crossVectors(normal, helper).normalize();
    const v = new Vector3().crossVectors(normal, u).normalize();
    // Rayons entrelacés (petit, grand, moyen…) pour remplir l'espace avec peu de cartes.
    const k = (i * 0.618034) % 1;
    return {
      u,
      v,
      radius: lerp(ORBIT.RADIUS_MIN, ORBIT.RADIUS_MAX, k),
      speed: lerp(ORBIT.SPEED_MIN, ORBIT.SPEED_MAX, rand()) * (1 - k * 0.35),
      phase: golden * i * 2.3 + rand() * 0.5,
      spin: lerp(ORBIT.SPIN_MIN, ORBIT.SPIN_MAX, rand()) * (rand() < 0.5 ? -1 : 1),
      spinPhase: rand() * Math.PI * 2,
      tilt: (rand() - 0.5) * 0.9,
      wobble: rand() * Math.PI * 2,
      jitter: rand() * 2 - 1,
    };
  });
}

const _e = new Euler();
const _qa = new Quaternion();
const _qb = new Quaternion();
const _pa = new Vector3();

export function CardSwarm({ reduced }: { reduced: boolean }) {
  const deck = useMemo(() => allCards.slice(0, LOGO.CARDS_PER_LETTER[0] + LOGO.CARDS_PER_LETTER[1]), []);
  const orbits = useMemo(() => buildOrbits(deck.length), [deck.length]);
  const groups = useRef<(Group | null)[]>([]);
  const time = useRef({ last: 0, tau: 0 });

  useFrame(() => {
    const L = introLayout;
    const tm = introClock.timings;
    if (!L || !tm) return;
    const t = introClock.t;
    const shape = L.shape;

    // Temps d'orbite intégré : l'accélération reste continue (pas de saut de phase).
    const interval = tm.boxesAt[1] ?? 0;
    const ramp = smoothstep((t - interval) / Math.max(0.001, tm.alignAt - interval));
    const dt = clamp(t - time.current.last, 0, 0.25);
    time.current.last = t;
    time.current.tau += dt * (1 + (ORBIT.ACCELERATE - 1) * ramp);
    const tau = time.current.tau;
    const tighten = lerp(1, ORBIT.TIGHTEN, ramp);

    const orbitH = ORBIT.CARD_SIZE * L.unit;
    const logoH = shape ? LOGO.CARD_SIZE * shape.letterHeight * L.logoScale : orbitH;

    for (let i = 0; i < deck.length; i++) {
      const g = groups.current[i];
      if (!g) continue;
      g.visible = L.ready;
      if (!L.ready) continue;
      const o = orbits[i];
      const slot = shape?.slots[i];

      // --- Orbite autour de la sphère
      const a = o.phase + o.speed * tau;
      const rad = o.radius * L.unit * tighten;
      _pa.copy(o.u).multiplyScalar(Math.cos(a) * rad).addScaledVector(o.v, Math.sin(a) * rad);
      _pa.z *= ORBIT.DEPTH;
      _e.set(Math.sin(tau * 0.7 + o.wobble) * 0.3, o.spinPhase + o.spin * tau, o.tilt);
      _qa.setFromEuler(_e);

      // --- Place sur le logo (cascade le long du tracé)
      const k = reduced ? 1 : clamp((t - tm.alignAt - i * LOGO.STAGGER) / LOGO.ALIGN_DURATION);
      const e = reduced ? 1 : easeInOutCubic(k);
      if (!slot || e <= 0) {
        g.position.copy(_pa);
        g.quaternion.copy(_qa);
        g.scale.setScalar(orbitH);
        continue;
      }
      const phase = Math.PI * 2 * slot.s * LOGO.WAVE_FREQUENCY - t * LOGO.WAVE_SPEED;
      const wave = reduced ? 0 : Math.sin(phase) * LOGO.WAVE_AMPLITUDE * logoH;
      const tx = slot.x * L.logoScale;
      const ty = slot.y * L.logoScale;
      const tz = (o.jitter * LOGO.DEPTH_JITTER + i * LOGO.STACK_STEP) * logoH + wave;
      const sway = reduced ? 0 : Math.cos(phase) * 0.14;
      _e.set(sway, sway * 0.6, slot.rotZ);
      _qb.setFromEuler(_e);

      const lift = Math.sin(Math.PI * e) * LOGO.ARC_LIFT * logoH;
      g.position.set(lerp(_pa.x, tx, e), lerp(_pa.y, ty, e), lerp(_pa.z, tz, e) + lift);
      g.quaternion.copy(_qa).slerp(_qb, e);
      g.scale.setScalar(lerp(orbitH, logoH, e));
    }
  });

  return (
    <>
      {deck.map((card, i) => (
        <group
          key={card.id}
          visible={false}
          ref={(g) => {
            groups.current[i] = g;
          }}
        >
          <PlayingCard3D card={card} quality="small" />
        </group>
      ))}
    </>
  );
}
