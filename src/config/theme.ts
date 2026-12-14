/**
 * Réglages du thème automatique.
 * Entre `lightStartHour` (inclus) et `darkStartHour` (exclu), le site est en mode clair.
 * Le reste du temps, il passe en mode sombre. Le choix manuel du visiteur
 * (stocké dans localStorage sous `storageKey`) prime toujours sur l'heure.
 */
export const themeConfig = {
  lightStartHour: 7,
  darkStartHour: 19,
  storageKey: "ss-theme",
  /** Fréquence de re-vérification de l'heure en mode « Auto » (ms). */
  recheckInterval: 60_000,
} as const;

export type ThemeMode = "auto" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";
