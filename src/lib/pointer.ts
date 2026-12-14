"use client";

/**
 * Position normalisée du pointeur (-1 → 1), partagée par les scènes 3D
 * pour la parallaxe souris (desktop uniquement). Aucun re-render React.
 */
export const pointer = { x: 0, y: 0, active: false };

let installed = false;
export function installPointerTracking() {
  if (installed || typeof window === "undefined") return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  installed = true;
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.active = true;
    },
    { passive: true },
  );
}
