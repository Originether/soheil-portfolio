"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  BufferAttribute,
  Color,
  IcosahedronGeometry,
  ShaderMaterial,
  type Group,
  type Mesh,
} from "three";
import { damp, seeded } from "@/lib/utils";
import type { LogoProps } from "./types";

const vertex = /* glsl */ `
  attribute vec3 aCenter;
  attribute vec3 aNormal;
  attribute float aRand;
  uniform float uTime;
  uniform float uExplode;
  uniform float uGlitch;
  uniform vec2 uShift;
  varying float vRand;
  float hash(float n) { return fract(sin(n) * 43758.5453123); }
  void main() {
    vRand = aRand;
    vec3 p = position;
    // Fragmentation : chaque triangle s'éloigne le long de sa normale.
    float e = uExplode * (0.35 + aRand * 0.9);
    p += aNormal * e;
    // Rotation propre de l'éclat autour de son centre
    vec3 local = p - aCenter - aNormal * e;
    float a = e * (aRand - 0.5) * 3.0;
    float c = cos(a), s = sin(a);
    local.xy = mat2(c, -s, s, c) * local.xy;
    p = aCenter + aNormal * e + local;
    // Glitch : déplacement saccadé de certaines bandes
    float tick = floor(uTime * 12.0);
    float band = step(0.82, hash(floor(p.y * 6.0) + tick));
    p.x += band * uGlitch * (hash(tick + aRand * 10.0) - 0.5) * 0.35;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p + vec3(uShift, 0.0), 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uIntensity;
  varying float vRand;
  void main() {
    gl_FragColor = vec4(uColor * uIntensity * (0.7 + vRand * 0.6), uOpacity);
  }
`;

function buildGeometry(detail: number) {
  const geo = new IcosahedronGeometry(1.05, detail);
  if (geo.index) geo.copy(geo.toNonIndexed());
  const pos = geo.getAttribute("position");
  const count = pos.count;
  const centers = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const rands = new Float32Array(count);
  const rnd = seeded(42);
  for (let i = 0; i < count; i += 3) {
    const cx = (pos.getX(i) + pos.getX(i + 1) + pos.getX(i + 2)) / 3;
    const cy = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
    const len = Math.hypot(cx, cy, cz) || 1;
    const r = rnd();
    for (let k = 0; k < 3; k++) {
      centers.set([cx, cy, cz], (i + k) * 3);
      normals.set([cx / len, cy / len, cz / len], (i + k) * 3);
      rands[i + k] = r;
    }
  }
  geo.setAttribute("aCenter", new BufferAttribute(centers, 3));
  geo.setAttribute("aNormal", new BufferAttribute(normals, 3));
  geo.setAttribute("aRand", new BufferAttribute(rands, 1));
  return geo;
}

function makeMaterial(color: string, shift: [number, number], intensity: number, opacity: number) {
  return new ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    wireframe: true,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uExplode: { value: 0 },
      uGlitch: { value: 0 },
      uShift: { value: shift },
      uColor: { value: new Color(color) },
      uOpacity: { value: opacity },
      uIntensity: { value: intensity },
    },
  });
}

/**
 * Cyberpunk (design fiction) : polyèdre wireframe néon qui se fragmente en éclats,
 * avec glitch (déplacement de vertices) et léger décalage chromatique (3 passes RVB).
 */
export function LogoCyberpunk({ palette, state, lite }: LogoProps) {
  const group = useRef<Group>(null);
  const sm = useRef({ progress: 0, glitch: 0 });
  const geometry = useMemo(() => buildGeometry(lite ? 0 : 1), [lite]);
  const materials = useMemo(
    () => [
      makeMaterial(palette.accent, [0, 0], 1.3, 1),
      makeMaterial("#ff2a4a", [0.018, 0.004], 0.9, 0.55),
      makeMaterial("#2ad4ff", [-0.018, -0.004], 0.9, 0.55),
    ],
    [palette.accent],
  );

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const st = sm.current;
    st.progress = damp(st.progress, state.current.progress, 4, dt);
    // Burst de glitch pseudo-aléatoire
    const burst = Math.sin(t * 1.7) * Math.sin(t * 0.63) > 0.72 ? 1 : 0;
    st.glitch = damp(st.glitch, Math.max(burst, state.current.hover * 0.6), 10, dt);
    const explode = 0.05 + Math.max(0, Math.sin(t * 0.6)) * 0.12 + st.progress * 0.55 + state.current.hover * 0.3;
    const g = group.current;
    if (!g) return;
    const shift = 0.012 + st.glitch * 0.05;
    for (let i = 0; i < 3; i++) {
      const m = (g.children[i] as Mesh).material as ShaderMaterial;
      m.uniforms.uTime.value = t;
      m.uniforms.uExplode.value = explode;
      m.uniforms.uGlitch.value = st.glitch;
      if (i > 0) m.uniforms.uShift.value = i === 1 ? [shift, shift * 0.2] : [-shift, -shift * 0.2];
    }
    g.rotation.y = t * 0.25 + st.progress * 2;
    g.rotation.x = t * 0.12;
  });

  return (
    <group ref={group}>
      {materials.map((m, i) => (
        <mesh key={i} geometry={geometry} material={m} />
      ))}
      <mesh scale={0.45}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color={palette.deep} emissive={palette.accent} emissiveIntensity={0.8} transparent opacity={0.9} flatShading />
      </mesh>
    </group>
  );
}
