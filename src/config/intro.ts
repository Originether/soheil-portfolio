/**
 * Réglages de l'écran d'introduction (cartes + logo SS).
 * Toutes les durées sont en secondes ; les tailles 3D sont relatives (voir chaque commentaire).
 */
export const introConfig = {
  // ---- Affichage -------------------------------------------------------------
  /** Forcer l'intro à chaque chargement (pratique en développement). */
  ALWAYS_SHOW_INTRO: false,
  /** Clé sessionStorage : l'intro n'est montrée qu'une fois par session d'onglet. */
  STORAGE_KEY: "ss-intro-seen",
  /** `?intro=1` dans l'URL force l'intro. */
  URL_PARAM: "intro",
  /** À la fin, ramener sur la page d'accueil (« / ») même si on est entré par une autre page. */
  REDIRECT_TO_HOME: true,

  // ---- Timeline (horloge unique) --------------------------------------------
  /** Durée totale, sortie comprise : jamais dépassée. */
  TOTAL: 15,
  /** Écart entre l'apparition des boîtes de texte (0 s, 5 s, 10 s). */
  TEXT_INTERVAL: 5,
  /** Les cartes quittent leur orbite pour former le logo. */
  ALIGN_AT: 10,
  /** Durée de la transition de sortie (prise sur la fin de TOTAL). */
  EXIT_DURATION: 1.3,
  /** Apparition d'une boîte de texte (fondu + translation), et décalage entre ses lignes. */
  BOX_REVEAL: 0.9,
  LINE_STAGGER: 0.12,

  /** Version `prefers-reduced-motion` : calme et courte. */
  REDUCED: {
    TOTAL: 5,
    TEXT_INTERVAL: 1.2,
    EXIT_DURATION: 0.6,
  },

  // ---- Sphère ---------------------------------------------------------------
  SPHERE: {
    /** Rayon de base, en fraction de la petite dimension de la zone centrale. */
    RADIUS: 0.1,
    /** Échelle au début et à ALIGN_AT. */
    SCALE_START: 0.3,
    SCALE_END: 1.5,
    /** Temps de disparition derrière le logo (à partir de ALIGN_AT). */
    DISSOLVE: 1.4,
  },

  // ---- Phase orbite (0 → ALIGN_AT) ------------------------------------------
  ORBIT: {
    /** Graine du hasard : même essaim à chaque visite. */
    SEED: 1907,
    /** Rayons des orbites, en fraction de la petite dimension de la zone. */
    RADIUS_MIN: 0.3,
    RADIUS_MAX: 0.64,
    /** Hauteur d'une carte en orbite, en fraction de la petite dimension de la zone. */
    CARD_SIZE: 0.13,
    /** Vitesse angulaire des orbites (rad/s) et rotation des cartes sur elles-mêmes. */
    SPEED_MIN: 0.3,
    SPEED_MAX: 0.6,
    SPIN_MIN: 0.7,
    SPIN_MAX: 1.5,
    /** Écrasement de la profondeur des orbites (1 = sphères parfaites). */
    DEPTH: 0.55,
    /** Entre TEXT_INTERVAL et ALIGN_AT : orbites resserrées (×) et accélérées (×). */
    TIGHTEN: 0.82,
    ACCELERATE: 1.35,
  },

  // ---- Phase logo (ALIGN_AT → fin) ------------------------------------------
  LOGO: {
    /** Cartes sur le 1er et le 2e « S » (la somme doit faire le nombre de cartes). */
    CARDS_PER_LETTER: [10, 9] as [number, number],
    /** Hauteur d'une carte, en fraction de la hauteur d'une lettre. */
    CARD_SIZE: 0.3,
    /** Espacement entre les deux S (1 = celui du SVG). Plus serré sur écran étroit. */
    LETTER_SPACING: { wide: 1, narrow: 0.86 },
    /** Trajet de chaque carte vers sa place, et décalage en cascade le long du tracé. */
    ALIGN_DURATION: 1.5,
    STAGGER: 0.055,
    /** Les cartes passent devant (vers la caméra) pendant le trajet, en hauteurs de carte. */
    ARC_LIFT: 1.2,
    /** Décalage en Z aléatoire par carte et empilement le long du tracé (en hauteurs de carte). */
    DEPTH_JITTER: 0.22,
    STACK_STEP: 0.012,
    /** Vague de profondeur qui parcourt le tracé. */
    WAVE_AMPLITUDE: 0.3,
    WAVE_FREQUENCY: 1.6,
    WAVE_SPEED: 2.2,
    /** Inclinaison maximale selon la souris (rad) ; automatique sur mobile. */
    TILT: 0.22,
  },

  // ---- Flou -----------------------------------------------------------------
  /** Flou CSS de la scène pendant les orbites (px) et une fois le logo formé. */
  BLUR_ORBIT: 6,
  BLUR_ON_LOGO: 0,

  /**
   * Forme du logo : squelette (trait central) de chaque « S », en SVG.
   * Pour utiliser votre propre logo : remplacez `S1` et `S2` par les tracés centraux
   * de vos lettres (un seul chemin chacun, dans le même repère `VIEWBOX`).
   * Les cartes sont réparties à intervalles égaux le long de chaque tracé.
   */
  SHAPE: {
    VIEWBOX: "0 0 150 100",
    S1: "M 62 27 C 60 14 49 8 35 8 C 20 8 9 15 9 28 C 9 42 22 46 35 50 C 50 54 62 59 62 72 C 62 86 50 92 35 92 C 19 92 8 85 7 72",
    S2: "M 143 27 C 141 14 130 8 116 8 C 101 8 90 15 90 28 C 90 42 103 46 116 50 C 131 54 143 59 143 72 C 143 86 131 92 116 92 C 100 92 89 85 88 72",
  },
} as const;

export type IntroTimings = {
  reduced: boolean;
  total: number;
  boxesAt: number[];
  alignAt: number;
  exitAt: number;
  exitDuration: number;
};

/** Durées effectives (normales ou réduites). */
export function getIntroTimings(reduced: boolean): IntroTimings {
  const c = introConfig;
  const total = reduced ? c.REDUCED.TOTAL : c.TOTAL;
  const interval = reduced ? c.REDUCED.TEXT_INTERVAL : c.TEXT_INTERVAL;
  const exitDuration = reduced ? c.REDUCED.EXIT_DURATION : c.EXIT_DURATION;
  return {
    reduced,
    total,
    boxesAt: [0, interval, interval * 2],
    alignAt: reduced ? 0 : c.ALIGN_AT,
    exitAt: total - exitDuration,
    exitDuration,
  };
}
