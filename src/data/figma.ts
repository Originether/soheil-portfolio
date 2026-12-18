/**
 * ============================================================================
 *  CONTENU VENANT DE FIGMA — surcharges appliquées par-dessus les données.
 *
 *  `npm run figma:sync` lit le fichier Figma et écrit `figma.generated.json` :
 *  une liste « chemin → valeur », par exemple
 *    "profile.tagline"            → "Nouvelle accroche"
 *    "projects.limbo.heroMedia"   → { "type": "image", "src": "/media/figma/…", "ready": true }
 *    "projects.limbo.objectives.4"→ "Un objectif ajouté"
 *  Chaque chemin est appliqué ici, au chargement des données : le reste du site
 *  ne sait pas d'où vient le contenu. Sans fichier Figma, rien ne change.
 *  Conventions de nommage des calques : voir FIGMA.md à la racine du projet.
 * ============================================================================
 */
import generated from "./figma.generated.json";

type Json = string | number | boolean | null | Json[] | { [k: string]: Json };
type Values = Record<string, Json>;

type Generated = { fileKey?: string | null; lastModified?: string | null; values?: Values };
const data = generated as unknown as Generated;
// `npm run figma:template` lit les valeurs du code, sans les surcharges.
const values: Values = process.env.FIGMA_TEMPLATE === "1" ? {} : (data.values ?? {});

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Convertit une valeur Figma vers la forme attendue par la donnée existante. */
function coerce(existing: unknown, value: Json): unknown {
  // Liste de textes (outils, lignes d'intro…) écrite dans un seul calque : une entrée par ligne
  // (ou séparée par des virgules si tout tient sur une ligne).
  if (Array.isArray(existing) && typeof value === "string" && existing.every((e) => typeof e === "string")) {
    const parts = value.includes("\n") ? value.split("\n") : value.split(",");
    return parts.map((s) => s.trim()).filter(Boolean);
  }
  // Nombre (année du copyright…)
  if (typeof existing === "number" && typeof value === "string" && value.trim() !== "" && !Number.isNaN(Number(value))) {
    return Number(value);
  }
  // Média : on garde alt / ratio / label existants et on remplace le fichier.
  if (isObject(existing) && isObject(value)) return { ...existing, ...value };
  return value;
}

function setPath(root: unknown, path: string[], value: Json) {
  let node = root as Record<string, unknown> | unknown[];
  for (let i = 0; i < path.length; i++) {
    const key = path[i];
    const last = i === path.length - 1;
    const container = node as Record<string, unknown>;
    // Dans un tableau, un index au-delà de la fin ajoute un élément.
    const k = Array.isArray(node) ? Math.min(Number(key), node.length) : key;
    if (Array.isArray(node) && Number.isNaN(Number(key))) return; // chemin invalide : ignoré
    if (last) {
      container[k as string] = coerce(container[k as string], value);
      return;
    }
    if (container[k as string] === undefined || container[k as string] === null) {
      container[k as string] = /^\d+$/.test(path[i + 1]) ? [] : {};
    }
    node = container[k as string] as Record<string, unknown>;
  }
}

/**
 * Applique les valeurs Figma dont le chemin commence par `scope` sur `target`.
 * Pour les projets, `scope` vaut « projects.<slug> ».
 */
export function applyFigma<T>(target: T, scope: string): T {
  // Calque qui remplace tout le bloc (ex. « #tools » : une ligne par outil).
  if (scope in values) {
    const next = coerce(target, values[scope]);
    if (Array.isArray(target) && Array.isArray(next)) target.splice(0, target.length, ...next);
    else if (isObject(target) && isObject(next)) Object.assign(target, next);
  }
  const prefix = `${scope}.`;
  // Tri : un élément ajouté (index n) doit exister avant ses sous-champs (n.title…).
  const keys = Object.keys(values)
    .filter((k) => k.startsWith(prefix))
    .sort((a, b) => a.split(".").length - b.split(".").length || a.localeCompare(b, "en", { numeric: true }));
  for (const key of keys) setPath(target, key.slice(prefix.length).split("."), values[key]);
  return target;
}

/** Valeurs Figma brutes dont le chemin commence par `prefix` (ex. « style.type. »), sans le préfixe. */
export function figmaValues(prefix: string): Record<string, Json> {
  return Object.fromEntries(
    Object.entries(values)
      .filter(([k]) => k.startsWith(prefix))
      .map(([k, v]) => [k.slice(prefix.length), v]),
  );
}

/** Infos sur la dernière synchronisation (affichées nulle part, utiles au débogage). */
export const figmaSync = {
  fileKey: data.fileKey ?? null,
  lastModified: data.lastModified ?? null,
  count: Object.keys(values).length,
};
