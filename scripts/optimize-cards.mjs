#!/usr/bin/env node
/**
 * Optimisation des cartes à jouer.
 *
 *   npm run cards
 *
 * Lit les images de `public/cards/source/` (19 faces + 1 dos nommé « background »),
 * puis pour chacune :
 *   1. rogne la marge transparente autour de la carte ;
 *   2. normalise au ratio commun (CARD_ASPECT, 5:7) — écart < 1 % accepté, au-delà : avertissement ;
 *   3. écrit `public/cards/<id>.webp` (HD, ~1024 px de haut) et `public/cards/<id>-512.webp`.
 * Les images ne sont JAMAIS agrandies : si la source est plus petite que la cible,
 * la sortie garde la taille de la source (et un avertissement l'indique).
 *
 * Génère enfin `src/data/cards.generated.ts` (ne pas modifier à la main :
 * les noms, catégories et l'ordre se règlent dans `src/data/cards.ts`).
 */
import { readdir, mkdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC_DIR = path.join(ROOT, "public/cards/source");
const OUT_DIR = path.join(ROOT, "public/cards");
const MANIFEST = path.join(ROOT, "src/data/cards.generated.ts");

/** Réglages */
const ASPECT = 5 / 7; // largeur / hauteur
const HD_HEIGHT = 1024;
const SMALL_HEIGHT = 512;
const EXPECTED_FACES = 19;
const BACK_NAME = /^(background|back|dos)$/i;
const EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif", ".tif", ".tiff"]);

const warnings = [];
const warn = (msg) => {
  warnings.push(msg);
  console.warn(`  ⚠ ${msg}`);
};

/** « ux-designer-sol » → « Ux Designer Sol » (affiné ensuite dans cards.ts). */
function slugify(name) {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Tailles visées que les sources ne permettent pas d'atteindre. */
const lowRes = new Set();
let smallestSource = Infinity;

async function processCard(file) {
  const ext = path.extname(file);
  const id = slugify(path.basename(file, ext));
  const input = path.join(SRC_DIR, file);

  // 1. Rognage de la marge transparente (ou unie) autour de la carte.
  const trimmed = await sharp(input).ensureAlpha().trim({ threshold: 8 }).toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = trimmed.info;
  smallestSource = Math.min(smallestSource, h);
  const ratio = w / h;
  const deviation = Math.abs(ratio / ASPECT - 1);
  if (deviation > 0.01) {
    warn(`${file} : ratio ${ratio.toFixed(4)} (attendu ${ASPECT.toFixed(4)}, écart ${(deviation * 100).toFixed(1)} %)`);
  }

  // 2 & 3. Deux tailles, jamais d'agrandissement.
  const outputs = {};
  for (const [key, target, suffix, quality] of [
    ["hd", HD_HEIGHT, "", 90],
    ["small", SMALL_HEIGHT, "-512", 84],
  ]) {
    const height = Math.min(target, h);
    const width = Math.round(height * ASPECT);
    if (h < target) lowRes.add(`${target}`);
    const name = `${id}${suffix}.webp`;
    await sharp(trimmed.data)
      .resize({ width, height, fit: "fill", kernel: "lanczos3" })
      .webp({ quality, alphaQuality: 100, effort: 5, smartSubsample: true })
      .toFile(path.join(OUT_DIR, name));
    const { size } = await stat(path.join(OUT_DIR, name));
    outputs[key] = { src: `/cards/${name}`, width, height, size };
  }
  return { id, file, isBack: BACK_NAME.test(id), source: { width: w, height: h }, ...outputs };
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const all = (await readdir(SRC_DIR)).filter((f) => !f.startsWith("."));
  const files = all.filter((f) => EXTENSIONS.has(path.extname(f).toLowerCase())).sort();
  const ignored = all.filter((f) => !files.includes(f));
  if (ignored.length) warn(`fichiers ignorés (format inattendu) : ${ignored.join(", ")}`);

  console.log(`Cartes trouvées : ${files.length} dans public/cards/source/`);
  const cards = [];
  for (const f of files) {
    const c = await processCard(f);
    cards.push(c);
    console.log(
      `  ✓ ${c.id.padEnd(18)} ${c.source.width}×${c.source.height} → HD ${c.hd.width}×${c.hd.height} (${(c.hd.size / 1024).toFixed(0)} Ko), ` +
        `512 ${c.small.width}×${c.small.height} (${(c.small.size / 1024).toFixed(0)} Ko)`,
    );
  }

  const backs = cards.filter((c) => c.isBack);
  const faces = cards.filter((c) => !c.isBack);
  if (backs.length !== 1) warn(`dos « background » : ${backs.length} trouvé(s), 1 attendu`);
  if (faces.length !== EXPECTED_FACES) warn(`${faces.length} faces trouvées, ${EXPECTED_FACES} attendues`);
  const ids = new Set();
  for (const c of cards) {
    if (ids.has(c.id)) warn(`identifiant en double : ${c.id}`);
    ids.add(c.id);
  }
  const back = backs[0];
  if (lowRes.size) {
    warn(
      `sources trop petites (${smallestSource} px de haut au minimum) pour les tailles ${[...lowRes].join(" / ")} px : ` +
        `sorties gardées à la taille d'origine, sans agrandissement. Déposez des originaux ≥ ${HD_HEIGHT} px de haut puis relancez.`,
    );
  }

  const entry = (c) =>
    `  { id: ${JSON.stringify(c.id)}, front: ${JSON.stringify(c.hd.src)}, frontSmall: ${JSON.stringify(c.small.src)} },`;
  const ts = `// Fichier GÉNÉRÉ par scripts/optimize-cards.mjs — ne pas modifier à la main.
// Pour renommer, catégoriser ou réordonner les cartes : src/data/cards.ts

/** Ratio largeur / hauteur commun à toutes les cartes. */
export const CARD_ASPECT = ${ASPECT};

/** Dos commun (« Background »). */
export const GENERATED_CARD_BACK = ${JSON.stringify(back?.hd.src ?? "/cards/background.webp")};
export const GENERATED_CARD_BACK_SMALL = ${JSON.stringify(back?.small.src ?? "/cards/background-512.webp")};

/** Faces détectées (ordre alphabétique des fichiers). */
export const generatedCards = [
${faces.map(entry).join("\n")}
] as const;
`;
  await writeFile(MANIFEST, ts);
  console.log(`\nManifeste écrit : src/data/cards.generated.ts (${faces.length} faces + ${back ? 1 : 0} dos)`);
  if (warnings.length) console.log(`\n${warnings.length} avertissement(s) — voir ci-dessus.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
