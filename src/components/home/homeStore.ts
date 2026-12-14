/**
 * État de scroll de l'accueil, partagé entre ScrollTrigger (écriture) et la scène
 * 3D (lecture à chaque frame), sans aucun re-render React.
 */
export const homeStore = {
  /** Progression continue dans les projets : 0 (projet 1) → N-1 (dernier). */
  f: 0,
  /** Entrée de la section projets dans l'écran (0 → 1). */
  enter: 0,
  /** Sortie de la section projets (0 → 1). */
  leave: 0,
  /** Sortie du hero (0 → 1). */
  heroOut: 0,
  /** Vrai si la section projets est épinglée (desktop + animations autorisées). */
  pinned: false,
};

export function resetHomeStore() {
  homeStore.f = 0;
  homeStore.enter = 0;
  homeStore.leave = 0;
  homeStore.heroOut = 0;
  homeStore.pinned = false;
}
