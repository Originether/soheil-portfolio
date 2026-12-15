import type { LogoKey } from "@/data/projects";

/**
 * État partagé d'un logo, muté hors du cycle React (scroll, survol…)
 * et lu à chaque frame par la scène 3D.
 *  - presence : 0 → invisible, 1 → pleinement présent (crossfade, dissolution)
 *  - progress : 0 → 1, progression du scroll propre au logo
 *  - hover    : 0 → 1, survol (cartes My Work)
 */
export type LogoState = { presence: number; progress: number; hover: number };
export type LogoStateRef = { current: LogoState };

export type LogoPalette = { base: string; deep: string; accent: string };

export type LogoProps = {
  palette: LogoPalette;
  state: LogoStateRef;
  /** Version allégée (mobile) : moins de géométrie / particules. */
  lite?: boolean;
};

export type { LogoKey };

export const createLogoState = (init?: Partial<LogoState>): LogoStateRef => ({
  current: { presence: 1, progress: 0, hover: 0, ...init },
});

/** Palette du logo personnel « SS » : nacre (base) + chrome bleu électrique (accent). */
export const SS_PALETTE: LogoPalette = { base: "#eeeae3", deep: "#16171c", accent: "#6f9dff" };
