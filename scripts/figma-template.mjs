#!/usr/bin/env node
/**
 * Génère, à partir des données du site (src/data) :
 *   - scripts/figma-schema.json : la liste des contenus modifiables depuis Figma
 *     (texte, liste ou média), utilisée par `npm run figma:sync` pour vérifier les noms ;
 *   - FIGMA-KEYS.md : la même liste, lisible, avec les valeurs actuelles ;
 *   - figma-plugin/ : un petit plugin Figma qui crée (ou complète) en un clic :
 *       · la page « Portfolio — Content » : tous les textes, images et vidéos, plus un cadre
 *         « images supplémentaires » par projet ;
 *       · la page « Portfolio — Styles » : un exemple par style de texte (taille, interlignage,
 *         approche, graisse) et un rectangle par espacement (sa hauteur = l'écart).
 *     Les calques déjà présents ne sont jamais modifiés (voir FIGMA.md).
 *
 *   npm run figma:template
 *
 * À relancer quand la structure des données change (nouveau champ, nouveau projet…).
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createJiti } from "jiti";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const jiti = createJiti(import.meta.url, { alias: { "@": path.join(ROOT, "src") } });

// Les données sont lues SANS les surcharges Figma, pour repartir des valeurs du code.
process.env.FIGMA_TEMPLATE = "1";
const { projects } = await jiti.import(path.join(ROOT, "src/data/projects.ts"));
const { profile, skills, tools, timeline } = await jiti.import(path.join(ROOT, "src/data/profile.ts"));
const { introBoxes, introLabels } = await jiti.import(path.join(ROOT, "src/data/intro.ts"));
const { typeStyles, spaceStyles } = await jiti.import(path.join(ROOT, "src/data/style.ts"));

/** Champs techniques jamais exposés dans Figma. */
const SKIP = new Set(["slug", "color", "logo", "id", "initials", "phoneHref", "copyrightYear", "ready", "type", "ratio", "label"]);
/** Listes courtes éditées dans un seul calque (une entrée par ligne). */
const LIST_KEYS = /(^|\.)(tools|address|lines)$/;

const isMedia = (v) => v && typeof v === "object" && !Array.isArray(v) && typeof v.src === "string" && typeof v.type === "string";

/** entries : { key, kind: "text" | "list" | "media", value, group } */
function walk(value, key, group, out) {
  if (value == null) return;
  const last = key.split(".").pop();
  if (SKIP.has(last)) return;
  if (isMedia(value)) {
    out.push({ key, kind: "media", value, group });
    if (value.alt !== undefined) out.push({ key: `${key}.alt`, kind: "text", value: value.alt, group });
    return;
  }
  if (Array.isArray(value)) {
    if (LIST_KEYS.test(key) && value.every((v) => typeof v === "string")) {
      out.push({ key, kind: "list", value: value.join("\n"), group });
      return;
    }
    value.forEach((v, i) => walk(v, `${key}.${i}`, group, out));
    return;
  }
  if (typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      // Seul le type des blocs de travaux reste modifiable (pour en ajouter depuis Figma).
      if (k === "type" && /workBlocks\.\d+$/.test(key)) {
        out.push({ key: `${key}.type`, kind: "text", value: v, group });
        continue;
      }
      walk(v, `${key}.${k}`, group, out);
    }
    return;
  }
  if (typeof value === "string" || typeof value === "number") out.push({ key, kind: "text", value: String(value), group });
}

const entries = [];
walk(profile, "profile", "Profile & home", entries);
walk(introBoxes, "intro", "Intro", entries);
walk(introLabels, "introLabels", "Intro", entries);
walk(skills, "skills", "About", entries);
entries.push({ key: "tools", kind: "list", value: tools.join("\n"), group: "About" });
walk(timeline, "timeline", "About", entries);
for (const p of projects) walk(p, `projects.${p.slug}`, `Project — ${p.title}`, entries);
// Cadre d'images supplémentaires, un par projet.
for (const p of projects) entries.push({ key: `projects.${p.slug}.extraImages`, kind: "mediaList", value: "", group: `Project — ${p.title}` });
// Page Styles.
for (const t of typeStyles) entries.push({ key: `style.type.${t.key}`, kind: "type", value: t, group: "Typography" });
for (const sp of spaceStyles) entries.push({ key: `style.space.${sp.key}`, kind: "space", value: sp, group: "Spacing" });

// ---- Schéma (motifs : les index deviennent « * » pour accepter les ajouts) ----
const schema = {};
for (const e of entries) schema[e.key.replace(/\.\d+(?=\.|$)/g, ".*")] = e.kind;
await writeFile(path.join(ROOT, "scripts/figma-schema.json"), `${JSON.stringify(schema, null, 2)}\n`);

// ---- Référence lisible ----
const esc = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " / ");
const cut = (s) => (s.length > 70 ? `${s.slice(0, 67)}…` : s);
let md = `# Calques Figma reconnus par le portfolio\n\nFichier généré par \`npm run figma:template\` — ne pas modifier à la main.\nMode d'emploi : [FIGMA.md](FIGMA.md).\n`;
const KIND = {
  text: "Texte",
  list: "Liste (une ligne par entrée)",
  media: "Image ou vidéo",
  mediaList: "Cadre d'images supplémentaires",
  type: "Style de texte (calque d'exemple)",
  space: "Espacement (hauteur du rectangle)",
};
const describe = (e) =>
  e.kind === "media"
    ? `${e.value.type} — ${e.value.src}${e.value.ready ? "" : " (placeholder)"}`
    : e.kind === "mediaList"
      ? "vide (galerie affichée dès qu'une image est ajoutée)"
      : e.kind === "type"
        ? `${e.value.size} px · interligne ${e.value.lineHeight} · approche ${e.value.letterSpacing} em · graisse ${e.value.weight}`
        : e.kind === "space"
          ? `${e.value.size} px`
          : cut(esc(e.value));
let current = "";
for (const e of entries) {
  if (e.group !== current) {
    current = e.group;
    md += `\n## ${current}\n\n| Nom du calque | Type | Valeur actuelle |\n| --- | --- | --- |\n`;
  }
  md += `| \`#${e.key}\` | ${KIND[e.kind]} | ${esc(describe(e))} |\n`;
}
await writeFile(path.join(ROOT, "FIGMA-KEYS.md"), md);

// ---- Plugin Figma ----
const pluginDir = path.join(ROOT, "figma-plugin");
await mkdir(pluginDir, { recursive: true });
const manifest = {
  name: "Soheil Portfolio — Content",
  id: "soheil-portfolio-content",
  api: "1.0.0",
  main: "code.js",
  editorType: ["figma"],
  documentAccess: "dynamic-page",
  networkAccess: { allowedDomains: ["none"] },
};
await writeFile(path.join(pluginDir, "manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

const ratioOf = (r) => {
  const [w, h] = String(r || "16/9").split("/").map(Number);
  return w && h ? h / w : 9 / 16;
};
const DATA = {
  ENTRIES: entries
    .filter((e) => ["text", "list", "media"].includes(e.kind))
    .map((e) =>
      e.kind === "media"
        ? { key: e.key, kind: "media", group: e.group, video: e.value.type === "video", src: e.value.ready ? e.value.src : "", h: ratioOf(e.value.ratio) }
        : { key: e.key, kind: e.kind, group: e.group, text: e.value },
    ),
  LISTS: entries.filter((e) => e.kind === "mediaList").map((e) => ({ key: e.key, kind: e.kind, group: e.group })),
  TYPES: typeStyles,
  SPACES: spaceStyles,
};

const src = await readFile(path.join(ROOT, "scripts/figma-plugin.src.js"), "utf8");
const code = src
  .replace("/* global figma, DATA */", `/* global figma */\nconst DATA = ${JSON.stringify(DATA)};`)
  .replace(/^\/\/ Source : .*\n\/\/ .*\n/m, "// GÉNÉRÉ par `npm run figma:template` depuis scripts/figma-plugin.src.js : ne pas modifier à la main.\n");
await writeFile(path.join(pluginDir, "code.js"), code);

console.log(`✓ ${entries.length} contenus : scripts/figma-schema.json, FIGMA-KEYS.md et figma-plugin/ générés.`);
