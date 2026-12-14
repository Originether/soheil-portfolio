"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BufferAttribute, BufferGeometry, Object3D, type Group, type InstancedMesh } from "three";
import { clamp, damp, seeded } from "@/lib/utils";
import type { LogoProps } from "./types";

type Network = {
  nodes: { x: number; y: number; z: number; birth: number; size: number }[];
  edges: { a: number; b: number; birth: number }[];
};

/** Réseau déterministe : des nœuds naissent depuis le centre, reliés à leurs voisins. */
function buildNetwork(count: number): Network {
  const rnd = seeded(2024);
  const nodes: Network["nodes"] = [{ x: 0, y: 0, z: 0, birth: 0, size: 1.8 }];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 1; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const radius = 0.45 + rnd() * 0.75;
    nodes.push({
      x: Math.cos(th) * r * radius,
      y: y * radius * 0.9,
      z: Math.sin(th) * r * radius,
      birth: 0,
      size: 0.6 + rnd() * 0.9,
    });
  }
  // Naissance proportionnelle à la distance au centre (la pensée qui se construit)
  const dist = nodes.map((n) => Math.hypot(n.x, n.y, n.z));
  const maxD = Math.max(...dist);
  nodes.forEach((n, i) => (n.birth = (dist[i] / maxD) * 0.85 + rnd() * 0.1));

  const edges: Network["edges"] = [];
  const seen = new Set<string>();
  nodes.forEach((n, i) => {
    const near = nodes
      .map((o, j) => ({ j, d: Math.hypot(n.x - o.x, n.y - o.y, n.z - o.z) }))
      .filter((o) => o.j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, 3);
    for (const { j } of near) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ a: i, b: j, birth: Math.max(n.birth, nodes[j].birth) + 0.04 });
    }
  });
  edges.sort((p, q) => p.birth - q.birth);
  return { nodes, edges };
}

/**
 * PRP (recherche) : un réseau de nœuds reliés qui grandit au scroll —
 * la pensée qui se construit, connexion après connexion.
 */
export function LogoPRP({ palette, state, lite }: LogoProps) {
  const net = useMemo(() => buildNetwork(lite ? 26 : 52), [lite]);
  const group = useRef<Group>(null);
  const nodesRef = useRef<InstancedMesh>(null);
  const sm = useRef({ progress: 0, intro: 0 });
  const dummy = useMemo(() => new Object3D(), []);

  const lineGeo = useMemo(() => {
    const g = new BufferGeometry();
    const arr = new Float32Array(net.edges.length * 6);
    net.edges.forEach((e, i) => {
      const a = net.nodes[e.a];
      const b = net.nodes[e.b];
      arr.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6);
    });
    g.setAttribute("position", new BufferAttribute(arr, 3));
    g.setDrawRange(0, 0);
    return g;
  }, [net]);

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime;
    const st = sm.current;
    st.progress = damp(st.progress, state.current.progress, 4, dt);
    st.intro = Math.min(1, st.intro + dt * 0.5);
    // Croissance : intro au repos + scroll + survol, avec une respiration légère.
    const grow = clamp(0.3 * st.intro + st.progress * 0.8 + state.current.hover * 0.4 + Math.sin(t * 0.7) * 0.03, 0, 1.02);

    const inst = nodesRef.current;
    if (inst) {
      net.nodes.forEach((n, i) => {
        const k = clamp((grow - n.birth) * 8);
        const pulse = 1 + Math.sin(t * 2 + i) * 0.08;
        dummy.position.set(n.x, n.y, n.z);
        dummy.scale.setScalar(0.055 * n.size * k * pulse);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
    }
    const visible = net.edges.findIndex((e) => e.birth > grow);
    lineGeo.setDrawRange(0, (visible === -1 ? net.edges.length : visible) * 2);

    if (group.current) {
      group.current.rotation.y = t * 0.15 + st.progress * 1.2;
      group.current.rotation.x = Math.sin(t * 0.3) * 0.15;
    }
  });

  return (
    <group ref={group} scale={1.15}>
      <instancedMesh ref={nodesRef} args={[undefined, undefined, net.nodes.length]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshPhysicalMaterial
          color={palette.accent}
          emissive={palette.accent}
          emissiveIntensity={0.55}
          metalness={0.4}
          roughness={0.25}
          clearcoat={1}
          transparent
        />
      </instancedMesh>
      <lineSegments geometry={lineGeo}>
        <lineBasicMaterial color={palette.accent} transparent opacity={0.55} />
      </lineSegments>
    </group>
  );
}
