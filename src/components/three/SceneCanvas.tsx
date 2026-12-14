"use client";

import { Canvas, type CanvasProps } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type Props = Omit<CanvasProps, "children"> & {
  children: React.ReactNode;
  lite?: boolean;
  className?: string;
  /** Met la boucle de rendu en pause quand le canvas sort de l'écran. */
  pauseOffscreen?: boolean;
  /** Ajoute éclairage + environnement procédural (aucun fichier externe). */
  withLights?: boolean;
};

/** Éclairage studio procédural, partagé par toutes les scènes. */
export function StudioLights() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} />
      <directionalLight position={[-4, -2, -3]} intensity={0.5} color="#b8c4ff" />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 3, 4]} scale={[8, 2, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-5, 0, 1]} rotation-y={Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[5, -1, 1]} rotation-y={-Math.PI / 2} scale={[6, 3, 1]} />
        <Lightformer form="ring" intensity={2} position={[0, 0, -6]} scale={4} />
      </Environment>
    </>
  );
}

export function SceneCanvas({
  children,
  lite,
  className,
  pauseOffscreen = true,
  withLights = true,
  ...rest
}: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!pauseOffscreen || !wrap.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "100px" });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, [pauseOffscreen]);

  return (
    <div ref={wrap} className={cn("h-full w-full", className)}>
      <Canvas
        dpr={lite ? [1, 1.25] : [1, 1.5]}
        gl={{ antialias: !lite, alpha: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 6], fov: 35 }}
        frameloop={visible ? "always" : "never"}
        {...rest}
      >
        {withLights && <StudioLights />}
        {children}
      </Canvas>
    </div>
  );
}
