import { Shape, ShapeGeometry, type BufferGeometry } from "three";
import { CARD_ASPECT } from "@/data/cards";

/** Rayon des coins, en fraction de la hauteur de la carte (≈ celui des images). */
export const CARD_CORNER_RADIUS = 0.03;

let shared: BufferGeometry | null = null;

/**
 * Rectangle à coins arrondis de hauteur 1 (largeur = CARD_ASPECT), centré,
 * UV de 0 à 1 sur toute la carte. Partagé par toutes les cartes (un seul buffer GPU).
 */
export function getCardGeometry(): BufferGeometry {
  if (shared) return shared;
  const w = CARD_ASPECT;
  const h = 1;
  const r = CARD_CORNER_RADIUS;
  const x = -w / 2;
  const y = -h / 2;
  const s = new Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);

  const g = new ShapeGeometry(s, 6);
  // ShapeGeometry met les coordonnées en UV : on les ramène dans [0, 1].
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  }
  uv.needsUpdate = true;
  shared = g;
  return g;
}
