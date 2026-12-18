#!/usr/bin/env node
/**
 * Génère, à partir des données du site (src/data) :
 *   - scripts/figma-schema.json : la liste des contenus modifiables depuis Figma
 *     (texte, liste ou média), utilisée par `npm run figma:sync` pour vérifier les noms ;
 *   - FIGMA-KEYS.md : la même liste, lisible, avec les valeurs actuelles ;
 *   - figma-plugin/ : un petit plugin Figma qui crée en un clic la page « Portfolio — Content »
 *     avec tous les calques déjà nommés et remplis (voir FIGMA.md).
 *
 *   npm run figma:template
 *
 * À relancer quand la structure des données change (nouveau champ, nouveau projet…).
 */
import { mkdir, writeFile } from "node:fs/promises";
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

// ---- Schéma (motifs : les index deviennent « * » pour accepter les ajouts) ----
const schema = {};
for (const e of entries) schema[e.key.replace(/\.\d+(?=\.|$)/g, ".*")] = e.kind;
await writeFile(path.join(ROOT, "scripts/figma-schema.json"), `${JSON.stringify(schema, null, 2)}\n`);

// ---- Référence lisible ----
const esc = (s) => String(s).replace(/\|/g, "\\|").replace(/\n/g, " / ");
const cut = (s) => (s.length > 70 ? `${s.slice(0, 67)}…` : s);
let md = `# Calques Figma reconnus par le portfolio\n\nFichier généré par \`npm run figma:template\` — ne pas modifier à la main.\nMode d'emploi : [FIGMA.md](FIGMA.md).\n`;
const KIND = { text: "Texte", list: "Liste (une ligne par entrée)", media: "Image ou vidéo" };
let current = "";
for (const e of entries) {
  if (e.group !== current) {
    current = e.group;
    md += `\n## ${current}\n\n| Nom du calque | Type | Valeur actuelle |\n| --- | --- | --- |\n`;
  }
  const val = e.kind === "media" ? `${e.value.type} — ${e.value.src}${e.value.ready ? "" : " (placeholder)"}` : cut(esc(e.value));
  md += `| \`#${e.key}\` | ${KIND[e.kind]} | ${esc(val)} |\n`;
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
const pluginEntries = entries.map((e) =>
  e.kind === "media"
    ? { key: e.key, kind: "media", group: e.group, video: e.value.type === "video", src: e.value.ready ? e.value.src : "", h: ratioOf(e.value.ratio) }
    : { key: e.key, kind: e.kind, group: e.group, text: e.value },
);

const code = `// Généré par \`npm run figma:template\` — ne pas modifier à la main.
// Crée (ou recrée) la page « Portfolio — Content » : un cadre par section, un calque nommé « #… » par contenu.
const ENTRIES = ${JSON.stringify(pluginEntries)};
const PAGE_NAME = "Portfolio — Content";

function label(key) {
  return key.split(".").slice(-2).join(" › ");
}

async function run() {
  await figma.loadFontAsync({ family: "Inter", style: "Regular" });
  await figma.loadFontAsync({ family: "Inter", style: "Bold" });
  await figma.loadAllPagesAsync();
  const existing = figma.root.children.find((p) => p.name === PAGE_NAME);
  if (existing) {
    figma.notify("La page « " + PAGE_NAME + " » existe déjà : renommez-la ou supprimez-la pour la recréer.", { timeout: 6000 });
    figma.closePlugin();
    return;
  }
  const page = figma.createPage();
  page.name = PAGE_NAME;
  await figma.setCurrentPageAsync(page);

  const groups = [];
  for (const e of ENTRIES) {
    let g = groups.find((x) => x.name === e.group);
    if (!g) groups.push((g = { name: e.group, items: [] }));
    g.items.push(e);
  }

  let x = 0;
  for (const g of groups) {
    const frame = figma.createFrame();
    frame.name = g.name;
    frame.layoutMode = "VERTICAL";
    frame.primaryAxisSizingMode = "AUTO";
    frame.counterAxisSizingMode = "FIXED";
    frame.resize(720, 100);
    frame.paddingTop = frame.paddingBottom = frame.paddingLeft = frame.paddingRight = 48;
    frame.itemSpacing = 10;
    frame.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
    frame.x = x;
    x += 800;

    const title = figma.createText();
    title.fontName = { family: "Inter", style: "Bold" };
    title.fontSize = 32;
    title.characters = g.name;
    title.name = "Section title (not synced)";
    frame.appendChild(title);

    for (const e of g.items) {
      const cap = figma.createText();
      cap.characters = label(e.key) + (e.kind === "list" ? "  (one per line)" : "");
      cap.fontSize = 11;
      cap.fills = [{ type: "SOLID", color: { r: 0.55, g: 0.55, b: 0.55 } }];
      cap.name = "Label (not synced)";
      frame.appendChild(cap);
      cap.layoutAlign = "STRETCH";

      if (e.kind === "media" && !e.video) {
        const rect = figma.createRectangle();
        rect.name = "#" + e.key;
        rect.resize(624, Math.round(624 * e.h));
        rect.cornerRadius = 12;
        rect.fills = [{ type: "SOLID", color: { r: 0.92, g: 0.92, b: 0.92 } }];
        frame.appendChild(rect);
        continue;
      }
      const t = figma.createText();
      t.name = "#" + e.key;
      t.fontSize = e.kind === "media" ? 13 : /title$/.test(e.key) ? 22 : 15;
      if (/title$/.test(e.key)) t.fontName = { family: "Inter", style: "Bold" };
      t.characters = e.kind === "media" ? (e.src || "Paste the video link (.mp4) here") : String(e.text);
      if (e.kind === "media") t.fills = [{ type: "SOLID", color: { r: 0.2, g: 0.35, b: 0.9 } }];
      frame.appendChild(t);
      t.layoutAlign = "STRETCH";
      t.textAutoResize = "HEIGHT";
    }
    page.appendChild(frame);
  }
  figma.viewport.scrollAndZoomIntoView(page.children);
  figma.notify("Page « " + PAGE_NAME + " » créée : " + ENTRIES.length + " contenus.");
  figma.closePlugin();
}

run().catch((err) => {
  figma.notify("Erreur : " + err.message, { error: true });
  figma.closePlugin();
});
`;
await writeFile(path.join(pluginDir, "code.js"), code);

console.log(`✓ ${entries.length} contenus : scripts/figma-schema.json, FIGMA-KEYS.md et figma-plugin/ générés.`);
