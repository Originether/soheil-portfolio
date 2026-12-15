import type { LogoKey } from "@/data/projects";

/**
 * ============================================================================
 *  FORMES DES PROJETS — une famille de formes propre à chaque projet.
 *   limbo     : sphères brillantes et bulles (fond marin)
 *   duo-play  : rectangles pleins / au trait, barres (table, raquettes)
 *   cyberpunk : triangles et éclats néon
 *   prp       : hexagones et alvéoles
 *   frog      : orbites au trait — anneaux concentriques, pointillés, arcs, pastilles plates
 *  Les formes sont générées de façon déterministe (graine) : rendu identique
 *  côté serveur et côté client.
 * ============================================================================
 */
export type ShapePattern = LogoKey;

export type ShapeKind =
  | "sphere"
  | "bubble"
  | "rect"
  | "bar"
  | "triangle"
  | "hexagon"
  | "hexcluster"
  | "rings"
  | "dotring"
  | "arc"
  | "disc";

export type ShapeFill = "solid" | "outline" | "glow";

export type Shape = {
  kind: ShapeKind;
  fill: ShapeFill;
  /** Coin haut-gauche, en % du cadre. */
  x: number;
  y: number;
  /** Largeur en % de la largeur du cadre. */
  size: number;
  /** Hauteur / largeur. */
  aspect: number;
  /** Rotation de base (deg). */
  rot: number;
  /** Variante de dégradé (0 : accent → base → deep, 1 : base → deep, 2 : accent). */
  tone: 0 | 1 | 2;
  opacity: number;
  /** Animation propre au motif. */
  dur: number;
  delay: number;
  /** Mouvement lié au scroll (mode « local », piloté par --pg-c). */
  mx: number;
  my: number;
  mr: number;
  ms: number;
  /** Mode « stream » : vitesse de défilement (fraction du scroll) et rotation par pixel. */
  speed: number;
  spin: number;
  blur: number;
};

type Recipe = {
  /** Tirage pondéré des types de formes. */
  kinds: [ShapeKind, ShapeFill, number][];
  size: [number, number];
  aspects?: Partial<Record<ShapeKind, number[]>>;
  rotations?: number[];
  dur: [number, number];
};

const RECIPES: Record<ShapePattern, Recipe> = {
  limbo: {
    kinds: [
      ["sphere", "solid", 0.62],
      ["bubble", "solid", 0.38],
    ],
    size: [5, 30],
    // Lumière toujours en haut à gauche : quasiment pas de rotation.
    rotations: [-8, 0, 0, 8],
    dur: [7, 13],
  },
  "duo-play": {
    kinds: [
      ["rect", "solid", 0.5],
      ["rect", "outline", 0.3],
      ["bar", "solid", 0.2],
    ],
    size: [8, 34],
    aspects: { rect: [0.56, 0.56, 1, 0.7, 0.42], bar: [0.09, 0.12] },
    rotations: [-18, -8, 0, 0, 6, 12, 22],
    dur: [4, 8],
  },
  cyberpunk: {
    kinds: [
      ["triangle", "solid", 0.45],
      ["triangle", "glow", 0.4],
      ["triangle", "outline", 0.15],
    ],
    size: [6, 30],
    aspects: { triangle: [0.87, 0.87, 1.5, 0.55] },
    rotations: [-150, -90, -30, 0, 15, 40, 180],
    dur: [3, 7],
  },
  prp: {
    kinds: [
      ["hexagon", "solid", 0.4],
      ["hexagon", "outline", 0.35],
      ["hexcluster", "outline", 0.25],
    ],
    size: [7, 30],
    rotations: [0, 0, 30, 90],
    dur: [10, 18],
  },
  frog: {
    kinds: [
      ["rings", "outline", 0.3],
      ["dotring", "outline", 0.25],
      ["arc", "outline", 0.2],
      ["disc", "solid", 0.25],
    ],
    size: [8, 38],
    rotations: [0, 45, 120, 200, 290],
    dur: [24, 50],
  },
};

const ASPECT: Partial<Record<ShapeKind, number>> = { hexagon: 0.866, hexcluster: 0.9 };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const round = (n: number, d = 2) => Math.round(n * 10 ** d) / 10 ** d;

/**
 * Génère `count` formes pour un motif.
 *  - mode « local » : formes plutôt à droite (le texte est à gauche), mouvement au scroll modéré.
 *  - mode « stream » : formes réparties sur toute la largeur, qui défilent en boucle.
 */
export function buildShapes(pattern: ShapePattern, count: number, seed: string, mode: "local" | "stream"): Shape[] {
  const r = mulberry32(hash(`${pattern}:${seed}:${mode}`));
  const rc = RECIPES[pattern];
  const between = (a: number, b: number) => a + r() * (b - a);
  const pick = <T,>(list: T[]) => list[Math.floor(r() * list.length)];
  const total = rc.kinds.reduce((s, k) => s + k[2], 0);

  return Array.from({ length: count }, (_, i) => {
    let roll = r() * total;
    const [kind, fill] = rc.kinds.find((k) => (roll -= k[2]) <= 0) ?? rc.kinds[0];
    // En mode « local », le côté gauche (texte) ne reçoit que de petites formes discrètes.
    const left = mode === "local" && r() < 0.3;
    // Quelques grandes formes, beaucoup de petites.
    const t = Math.pow(r(), 1.6);
    const size = round(rc.size[0] + t * (rc.size[1] - rc.size[0]) * (i < 2 ? 1.3 : 1) * (left ? 0.6 : 1));
    const aspect = rc.aspects?.[kind] ? pick(rc.aspects[kind]!) : (ASPECT[kind] ?? 1);
    const x = mode === "local" ? (left ? between(-6, 34) : between(52, 100)) : between(-6, 94);
    const y = mode === "local" ? between(-12, 92) : r();
    const big = size > (rc.size[0] + rc.size[1]) / 2;
    return {
      kind,
      fill,
      x: round(x - size / 2),
      y: round(mode === "local" ? y - size / 2 : y, 3),
      size,
      aspect,
      rot: rc.rotations ? pick(rc.rotations) + round(between(-6, 6)) : round(between(0, 360)),
      tone: pick([0, 0, 1, 2] as const),
      opacity: round(
        mode === "local" ? (left ? between(0.3, 0.55) : big ? between(0.45, 0.7) : between(0.6, 0.95)) : between(0.35, 0.8),
      ),
      dur: round(between(rc.dur[0], rc.dur[1])),
      delay: round(-between(0, rc.dur[1])),
      mx: round(between(-14, 14)),
      my: round(between(-26, 26)),
      // Sphères de Limbo : le reflet reste en haut à gauche, donc pas de rotation au scroll.
      mr: pattern === "limbo" ? 0 : round(between(-40, 40)),
      ms: round(between(-0.2, 0.3)),
      // Les petites formes vont plus vite (effet de profondeur).
      speed: round(big ? between(0.15, 0.35) : between(0.4, 0.85)),
      spin: pattern === "limbo" ? 0 : round(between(-0.04, 0.04), 3),
      blur: mode === "stream" && big && r() < 0.45 ? round(between(2, 6), 1) : 0,
    };
  });
}
