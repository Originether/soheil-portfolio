import { projects } from "@/data/projects";
import type { LogoState } from "@/components/three/types";

/** Emplacements DOM des logos et états de survol des cartes My Work (hors React). */
export const workStore = {
  slots: new Map<string, HTMLElement>(),
  states: Object.fromEntries(
    projects.map((p) => [p.slug, { presence: 1, progress: 0, hover: 0 } satisfies LogoState]),
  ) as Record<string, LogoState>,
};
