import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      // Utilitaires typographiques personnalisés (globals.css) = tailles de police.
      "font-size": ["text-display-xl", "text-display-lg", "text-display-md", "text-display-sm", "text-eyebrow", "text-lead"],
    },
  },
});

/** Concatène des classes et résout les conflits Tailwind (la dernière l'emporte). */
export function cn(...classes: Array<string | false | null | undefined>) {
  return twMerge(classes.filter(Boolean).join(" "));
}

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smoothstep = (t: number) => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};
/** Interpolation exponentielle indépendante du framerate. */
export const damp = (current: number, target: number, lambda: number, dt: number) =>
  lerp(current, target, 1 - Math.exp(-lambda * dt));

/** Générateur pseudo-aléatoire déterministe (mulberry32) — rendu pur et reproductible. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Mélange deux couleurs hex et renvoie une chaîne `rgb()`. */
export function mixHex(a: string, b: string, t: number) {
  const [r1, g1, b1] = hexToRgb(a);
  const [r2, g2, b2] = hexToRgb(b);
  const k = clamp(t);
  return `rgb(${Math.round(lerp(r1, r2, k))} ${Math.round(lerp(g1, g2, k))} ${Math.round(lerp(b1, b2, k))})`;
}

export function pad2(n: number) {
  return n.toString().padStart(2, "0");
}
