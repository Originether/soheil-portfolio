import { Vector2, type Path } from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { introConfig } from "@/config/intro";

/** Place d'une carte sur le logo, dans le repère SVG recentré (Y vers le haut). */
export type LogoSlot = {
  x: number;
  y: number;
  /** Rotation Z : grand axe de la carte le long de la tangente, jamais tête en bas. */
  rotZ: number;
  /** Lettre (0 ou 1) et position normalisée (0 → 1) le long de tout le logo. */
  letter: number;
  s: number;
};

export type LogoShape = {
  slots: LogoSlot[];
  /** Hauteur d'une lettre (unités SVG) : référence pour la taille des cartes. */
  letterHeight: number;
  /** Boîte englobante des centres des cartes (unités SVG, recentrée). */
  width: number;
  height: number;
};

function parsePath(d: string): Path {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${introConfig.SHAPE.VIEWBOX}"><path d="${d}"/></svg>`;
  const data = new SVGLoader().parse(svg);
  const path = data.paths[0]?.subPaths[0];
  if (!path) throw new Error("Tracé du logo invalide (introConfig.SHAPE)");
  return path;
}

/** Ramène un angle dans ]-π/2, π/2] : la carte garde le haut vers le haut (sa silhouette est symétrique). */
function upright(a: number) {
  let r = a;
  while (r > Math.PI / 2) r -= Math.PI;
  while (r <= -Math.PI / 2) r += Math.PI;
  return r;
}

/**
 * Répartit `counts[i]` cartes à intervalles égaux (abscisse curviligne) le long de chaque « S ».
 * `spacing` resserre l'écart entre les deux lettres (écrans étroits).
 */
export function buildLogoShape(counts: readonly number[], spacing = 1): LogoShape {
  const letters = [introConfig.SHAPE.S1, introConfig.SHAPE.S2].map(parsePath);

  // Centres et hauteurs des lettres (échantillonnage).
  const boxes = letters.map((p) => {
    const pts = p.getSpacedPoints(80);
    const xs = pts.map((v) => v.x);
    const ys = pts.map((v) => v.y);
    return {
      cx: (Math.min(...xs) + Math.max(...xs)) / 2,
      minY: Math.min(...ys),
      maxY: Math.max(...ys),
    };
  });
  const letterHeight = Math.max(...boxes.map((b) => b.maxY - b.minY));
  // Écart entre lettres ajusté autour du milieu.
  const mid = (boxes[0].cx + boxes[letters.length - 1].cx) / 2;
  const shiftX = (i: number) => (boxes[i].cx - mid) * (spacing - 1);

  const total = counts.reduce((a, b) => a + b, 0);
  const raw: LogoSlot[] = [];
  const tangent = new Vector2();
  letters.forEach((path, li) => {
    const n = counts[li] ?? 0;
    for (let k = 0; k < n; k++) {
      const u = n === 1 ? 0.5 : k / (n - 1);
      const p = path.getPointAt(u);
      path.getTangentAt(u, tangent);
      // SVG : Y vers le bas → on inverse Y (et donc l'angle).
      const angle = Math.atan2(-tangent.y, tangent.x);
      raw.push({
        x: p.x + shiftX(li),
        y: -p.y,
        rotZ: upright(angle - Math.PI / 2),
        letter: li,
        s: total <= 1 ? 0 : raw.length / (total - 1),
      });
    }
  });

  // Recentrage sur l'origine.
  const xs = raw.map((s) => s.x);
  const ys = raw.map((s) => s.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const slots = raw.map((s) => ({ ...s, x: s.x - cx, y: s.y - cy }));
  return {
    slots,
    letterHeight,
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
}
