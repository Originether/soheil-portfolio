"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { AdditiveBlending, CanvasTexture, Color, NormalBlending, type Group, type Mesh, type Sprite } from "three";
import { introConfig } from "@/config/intro";
import { CARD_ASPECT } from "@/data/cards";
import { introClock } from "@/lib/intro";
import { pointer } from "@/lib/pointer";
import { clamp, damp, lerp, smoothstep } from "@/lib/utils";
import { TickerDriver } from "@/components/three/TickerDriver";
import { CardSwarm, introLayout } from "./CardSwarm";
import { buildLogoShape } from "./logoShape";

const CAM_Z = 12;
const FOV = 35;
const { SPHERE, LOGO } = introConfig;

type Theme = "light" | "dark";

/** Calcule la zone centrale (élément DOM `[data-intro-zone]`) en unités monde. */
function LayoutTracker() {
  const size = useThree((s) => s.size);

  useEffect(() => {
    const zone = document.querySelector<HTMLElement>("[data-intro-zone]");
    const shapes = {
      wide: buildLogoShape(LOGO.CARDS_PER_LETTER, LOGO.LETTER_SPACING.wide),
      narrow: buildLogoShape(LOGO.CARDS_PER_LETTER, LOGO.LETTER_SPACING.narrow),
    };
    const update = () => {
      const L = introLayout;
      if (size.width === 0) return;
      const vh = 2 * CAM_Z * Math.tan((FOV * Math.PI) / 360);
      const vw = vh * (size.width / size.height);
      const r = zone?.getBoundingClientRect() ?? new DOMRect(0, 0, size.width, size.height);
      L.cx = ((r.left + r.width / 2) / size.width - 0.5) * vw;
      L.cy = -((r.top + r.height / 2) / size.height - 0.5) * vh;
      L.width = (r.width / size.width) * vw;
      L.height = (r.height / size.height) * vh;
      L.unit = Math.min(L.width, L.height);
      L.narrow = L.width < L.height * 1.15;
      const shape = L.narrow ? shapes.narrow : shapes.wide;
      // Le logo (centres des cartes + débord d'une carte) tient dans la zone.
      const cardH = LOGO.CARD_SIZE * shape.letterHeight;
      const w = shape.width + cardH * Math.max(CARD_ASPECT, 0.85);
      const h = shape.height + cardH;
      L.logoScale = Math.min(L.width / w, L.height / h) * 0.96;
      L.shape = shape;
      L.ready = r.width > 0 && r.height > 0;
    };
    update();
    const ro = new ResizeObserver(update);
    if (zone) ro.observe(zone);
    window.addEventListener("resize", update);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", update);
      resetLayout();
    };
  }, [size]);

  return null;
}

function resetLayout() {
  introLayout.ready = false;
  introLayout.shape = null;
}

/** Halo radial généré en canvas 2D (aucun fichier). */
function makeHalo(theme: Theme) {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  if (theme === "dark") {
    g.addColorStop(0, "rgba(255,255,255,0.75)");
    g.addColorStop(0.22, "rgba(255,255,255,0.35)");
    g.addColorStop(0.5, "rgba(210,225,255,0.08)");
    g.addColorStop(1, "rgba(255,255,255,0)");
  } else {
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.24, "rgba(255,255,255,0.9)");
    g.addColorStop(0.34, "rgba(196,204,222,0.35)");
    g.addColorStop(0.6, "rgba(170,180,205,0.1)");
    g.addColorStop(1, "rgba(170,180,205,0)");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}

const sphereVertex = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;
const sphereFragment = /* glsl */ `
  uniform vec3 uRim;
  uniform float uRimStrength;
  varying vec3 vN;
  varying vec3 vV;
  void main() {
    float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.2);
    gl_FragColor = vec4(mix(vec3(1.0), uRim, f * uRimStrength), 1.0);
  }
`;

/** Sphère blanche lumineuse : grossit pendant les orbites, se dissout derrière le logo. */
function Sphere({ theme }: { theme: Theme }) {
  const mesh = useRef<Mesh>(null);
  const halo = useRef<Sprite>(null);
  const haloTex = useMemo(() => makeHalo(theme), [theme]);
  useEffect(() => () => haloTex.dispose(), [haloTex]);
  const uniforms = useMemo(
    () => ({
      uRim: { value: new Color(theme === "dark" ? "#dfe8ff" : "#9fa9bf") },
      uRimStrength: { value: theme === "dark" ? 0.35 : 0.7 },
    }),
    [theme],
  );

  useFrame(() => {
    const L = introLayout;
    const tm = introClock.timings;
    if (!mesh.current || !halo.current || !tm) return;
    const t = introClock.t;
    let s: number;
    if (tm.reduced) s = 0;
    else if (t < tm.alignAt) s = lerp(SPHERE.SCALE_START, SPHERE.SCALE_END, smoothstep(t / tm.alignAt));
    else s = SPHERE.SCALE_END * (1 - Math.pow(clamp((t - tm.alignAt) / SPHERE.DISSOLVE), 2));
    const r = SPHERE.RADIUS * L.unit * s;
    const visible = L.ready && r > 0.0005;
    mesh.current.visible = halo.current.visible = visible;
    mesh.current.scale.setScalar(r);
    // Légère pulsation du halo.
    halo.current.scale.setScalar(r * (6.5 + Math.sin(t * 2.1) * 0.25));
  });

  return (
    <group position-z={-0.6}>
      <mesh ref={mesh} visible={false}>
        <sphereGeometry args={[1, 48, 32]} />
        <shaderMaterial vertexShader={sphereVertex} fragmentShader={sphereFragment} uniforms={uniforms} />
      </mesh>
      <sprite ref={halo} visible={false}>
        <spriteMaterial
          map={haloTex}
          transparent
          depthWrite={false}
          blending={theme === "dark" ? AdditiveBlending : NormalBlending}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}

/** Groupe racine : centre de la zone, inclinaison souris, plongée de sortie. */
function Rig({ reduced, theme }: { reduced: boolean; theme: Theme }) {
  const rig = useRef<Group>(null);
  const tilt = useRef<Group>(null);
  const smooth = useRef({ x: 0, y: 0 });

  useFrame((_, dt) => {
    const L = introLayout;
    const tm = introClock.timings;
    if (!rig.current || !tilt.current || !tm) return;
    const t = introClock.t;

    // Sortie : la caméra « plonge » dans le logo (le logo vient au centre et traverse l'écran).
    const x = reduced ? 0 : clamp((t - tm.exitAt) / tm.exitDuration);
    const dive = x * x * x;
    rig.current.position.set(lerp(L.cx, 0, smoothstep(x)), lerp(L.cy, 0, smoothstep(x)), dive * (CAM_Z - 0.4));

    // Inclinaison : souris (desktop) ou balancement automatique (tactile), surtout une fois le logo formé.
    if (reduced) return;
    const formed = smoothstep((t - tm.alignAt) / LOGO.ALIGN_DURATION);
    const w = 0.35 + 0.65 * formed;
    const px = pointer.active ? pointer.x : Math.sin(t * 0.55) * 0.7;
    const py = pointer.active ? pointer.y : Math.cos(t * 0.43) * 0.45;
    smooth.current.x = damp(smooth.current.x, px, 3, dt);
    smooth.current.y = damp(smooth.current.y, py, 3, dt);
    tilt.current.rotation.y = smooth.current.x * LOGO.TILT * w;
    tilt.current.rotation.x = -smooth.current.y * LOGO.TILT * 0.8 * w;
    tilt.current.position.z = Math.sin(t * 0.8) * 0.06 * formed; // respiration
  });

  return (
    <group ref={rig}>
      <group ref={tilt}>
        <Sphere theme={theme} />
        <CardSwarm reduced={reduced} />
      </group>
    </group>
  );
}

/** Canvas plein écran de l'intro, rendu depuis le ticker GSAP (même horloge que les textes). */
export default function IntroScene({ reduced, theme, lite }: { reduced: boolean; theme: Theme; lite: boolean }) {
  return (
    <Canvas
      frameloop="never"
      dpr={lite ? [1, 1.25] : [1, 1.5]}
      gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, CAM_Z], fov: FOV, near: 0.1, far: 60 }}
      aria-hidden
    >
      <TickerDriver />
      <LayoutTracker />
      <Rig reduced={reduced} theme={theme} />
    </Canvas>
  );
}
