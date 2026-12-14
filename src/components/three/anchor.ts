import type { RootState } from "@react-three/fiber";
import type { Object3D } from "three";

/** Taille nominale (unités monde) occupée par un logo à l'échelle 1. */
export const LOGO_NOMINAL_SIZE = 3.1;

/**
 * Place `obj` au centre de l'élément DOM `el` (canvas plein écran, caméra fixe),
 * et l'échelonne pour tenir dans sa boîte. Renvoie le rect, ou null si absent.
 */
export function placeOnElement(obj: Object3D, el: Element | null, s: RootState) {
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return null;
  const vp = s.viewport.getCurrentViewport(s.camera, [0, 0, 0]);
  const { width, height } = s.size;
  obj.position.x = ((r.left + r.width / 2) / width - 0.5) * vp.width;
  obj.position.y = -((r.top + r.height / 2) / height - 0.5) * vp.height;
  const wWorld = (r.width / width) * vp.width;
  const hWorld = (r.height / height) * vp.height;
  obj.scale.setScalar(Math.min(wWorld, hWorld) / LOGO_NOMINAL_SIZE);
  return r;
}
