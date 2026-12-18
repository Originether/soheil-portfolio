/**
 * ============================================================================
 *  TYPOGRAPHIE & ESPACEMENTS — réglables depuis Figma (page « Portfolio — Styles »).
 *
 *  Chaque style de texte a, dans Figma, un calque d'exemple « #style.type.<nom> » :
 *  sa taille, son interlignage, son approche et sa graisse sont relus à la synchro.
 *  Chaque espacement a un rectangle « #style.space.<nom> » : sa hauteur donne l'écart.
 *
 *  Les valeurs ci-dessous sont celles du design d'origine, telles qu'affichées sur un
 *  écran de 1440 px de large. Un réglage Figma devient un multiplicateur : les tailles
 *  restent fluides et se réduisent sur mobile dans les mêmes proportions.
 *  Le résultat est injecté en variables CSS (--fs-*, --lh-*, --ls-*, --fw-*, --k-*)
 *  par src/app/layout.tsx et utilisé dans src/styles/globals.css.
 * ============================================================================
 */
import { figmaValues } from "./figma";

export type TypeStyle = {
  key: string;
  /** Description affichée dans Figma. */
  label: string;
  /** Texte d'exemple du calque Figma. */
  sample: string;
  /** Police : titres (Raleway) ou textes (Lato). */
  family: "display" | "body";
  /** Taille sur un écran de 1440 px, en px. */
  size: number;
  /** Interlignage, en multiple de la taille. */
  lineHeight: number;
  /** Approche, en em. */
  letterSpacing: number;
  weight: number;
  uppercase?: boolean;
};

export const typeStyles: TypeStyle[] = [
  { key: "display-xl", label: "Display XL — hero titles (home, projects)", sample: "Soheil Sharshar", family: "display", size: 114, lineHeight: 0.96, letterSpacing: -0.035, weight: 600 },
  { key: "display-lg", label: "Display L — big section titles", sample: "My work", family: "display", size: 81, lineHeight: 0.98, letterSpacing: -0.03, weight: 600 },
  { key: "display-md", label: "Display M — section titles", sample: "Context & objectives", family: "display", size: 52, lineHeight: 1.04, letterSpacing: -0.02, weight: 600 },
  { key: "display-sm", label: "Display S — small titles (blocks, cards)", sample: "Key takeaways", family: "display", size: 32, lineHeight: 1.12, letterSpacing: -0.01, weight: 600 },
  { key: "lead", label: "Lead — introductions, highlighted paragraphs", sample: "Be an explorer in a world with an infinite number of subjects.", family: "body", size: 24, lineHeight: 1.45, letterSpacing: -0.01, weight: 400 },
  { key: "body", label: "Body — running text", sample: "Today, before being a designer, I’m first and foremost someone who draws inspiration from cultural products.", family: "body", size: 17, lineHeight: 1.6, letterSpacing: 0, weight: 400 },
  { key: "small", label: "Small — captions, tags, details", sample: "UX Research · Figma · 2025", family: "body", size: 14, lineHeight: 1.43, letterSpacing: 0, weight: 400 },
  { key: "label", label: "Label — small capitals (labels, menus)", sample: "Role · Duration · Tools", family: "body", size: 12, lineHeight: 1.2, letterSpacing: 0.16, weight: 700, uppercase: true },
];

export type SpaceStyle = { key: string; label: string; size: number };

export const spaceStyles: SpaceStyle[] = [
  { key: "section", label: "Space around sections (top & bottom of each section)", size: 144 },
  { key: "block", label: "Space between big blocks (title → content, project blocks)", size: 96 },
  { key: "text", label: "Space between texts (title → paragraph, paragraphs)", size: 16 },
  { key: "grid", label: "Space between elements of a grid (cards, images, columns)", size: 24 },
  { key: "page", label: "Page side margins", size: 53 },
];

/** Graisses disponibles pour Lato (Raleway est variable : toutes les graisses). */
const LATO_WEIGHTS = [300, 400, 700, 900];

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : typeof v === "string" && v.trim() !== "" && !Number.isNaN(Number(v)) ? Number(v) : undefined);
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const round = (v: number, d = 4) => Number(v.toFixed(d));

/** Variables CSS issues des réglages Figma (vide si rien n'a été réglé). */
export function styleVars(): Record<string, string> {
  const vars: Record<string, string> = {};
  const types = figmaValues("style.type.");
  for (const t of typeStyles) {
    const v = types[t.key];
    if (!v || typeof v !== "object" || Array.isArray(v)) continue;
    const size = num(v.size);
    const lh = num(v.lineHeight);
    const ls = num(v.letterSpacing);
    const w = num(v.weight);
    if (size && size !== t.size) vars[`--fs-${t.key}`] = String(round(clamp(size / t.size, 0.25, 4)));
    if (lh && lh !== t.lineHeight) vars[`--lh-${t.key}`] = String(round(clamp(lh, 0.6, 3), 3));
    if (ls !== undefined && ls !== t.letterSpacing) vars[`--ls-${t.key}`] = `${round(clamp(ls, -0.2, 0.5), 4)}em`;
    if (w && w !== t.weight) {
      const weight = t.family === "body" ? LATO_WEIGHTS.reduce((a, b) => (Math.abs(b - w) < Math.abs(a - w) ? b : a)) : clamp(Math.round(w / 100) * 100, 100, 900);
      if (weight !== t.weight) vars[`--fw-${t.key}`] = String(weight);
    }
  }
  const spaces = figmaValues("style.space.");
  for (const s of spaceStyles) {
    const v = num(spaces[s.key]);
    if (v !== undefined && v !== s.size) vars[`--k-${s.key}`] = String(round(clamp(v / s.size, 0, 4)));
  }
  return vars;
}

/** Feuille de style à injecter dans <head> (ou chaîne vide). */
export function styleCss(): string {
  const entries = Object.entries(styleVars());
  return entries.length ? `:root{${entries.map(([k, v]) => `${k}:${v}`).join(";")}}` : "";
}
