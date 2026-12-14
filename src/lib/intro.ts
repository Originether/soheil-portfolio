import { useSyncExternalStore } from "react";
import { introConfig, type IntroTimings } from "@/config/intro";

// ---- Phase de l'intro (store externe, sans re-render inutile) ------------------
/**
 * - `unknown` : rendu serveur / hydratation (on ne sait pas encore) ;
 * - `active`  : intro en cours, site masqué et bloqué ;
 * - `exiting` : transition de sortie (les animations d'entrée du site démarrent) ;
 * - `done`    : intro terminée ou non affichée.
 */
export type IntroPhase = "unknown" | "active" | "exiting" | "done";

let phase: IntroPhase = "unknown";
const listeners = new Set<() => void>();

function getPhase(): IntroPhase {
  if (phase === "unknown" && typeof document !== "undefined") {
    phase = document.documentElement.getAttribute("data-intro") === "on" ? "active" : "done";
  }
  return phase;
}

export const introStore = {
  get: getPhase,
  set(next: IntroPhase) {
    if (getPhase() === next) return;
    phase = next;
    listeners.forEach((l) => l());
  },
  subscribe(cb: () => void) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
};

export function useIntroPhase() {
  return useSyncExternalStore(introStore.subscribe, introStore.get, () => "unknown" as IntroPhase);
}

/** `true` quand le site peut jouer ses animations d'entrée (intro absente ou en sortie). */
export function useSiteEntranceReady() {
  const p = useIntroPhase();
  return p === "exiting" || p === "done";
}

/** Mémorise que l'intro a été vue pour cette session. */
export function markIntroSeen() {
  try {
    sessionStorage.setItem(introConfig.STORAGE_KEY, "1");
  } catch {
    /* stockage indisponible : l'intro réapparaîtra, sans gravité */
  }
}

// ---- Horloge unique ------------------------------------------------------------
/**
 * Source de vérité de l'intro : `t` (secondes) est piloté par UNE timeline GSAP.
 * Textes, barre, flou, sphère et cartes lisent tous cette valeur ; aucun autre timer.
 */
export const introClock = {
  t: 0,
  timings: null as IntroTimings | null,
};
