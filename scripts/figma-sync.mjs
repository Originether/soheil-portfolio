#!/usr/bin/env node
/**
 * Synchronisation Figma → portfolio.
 *
 *   FIGMA_TOKEN=… FIGMA_FILE=<lien ou clé du fichier> npm run figma:sync
 *
 * Parcourt le fichier Figma et relève chaque calque dont le nom commence par « # » :
 *   - calque texte  « #projects.limbo.title »    → le texte remplace le titre du projet ;
 *   - calque image  « #projects.limbo.heroMedia » → l'image est exportée (WebP optimisé)
 *     dans public/media/figma/ et remplace le média ;
 *   - calque texte contenant un lien vers une vidéo (.mp4, .webm, .mov) ou un chemin
 *     « /media/… » → la vidéo remplace le média ;
 *   - cadre « #projects.limbo.extraImages » → chaque image (ou lien vidéo) placée dedans
 *     devient une image supplémentaire du projet, dans l'ordre du cadre ;
 *   - calque texte « #style.type.body » (page Styles) → sa taille, son interlignage, son
 *     approche et sa graisse règlent le style de texte correspondant ;
 *   - rectangle « #style.space.section » (page Styles) → sa hauteur règle l'espacement.
 * Le résultat est écrit dans src/data/figma.generated.json (appliqué par src/data/figma.ts).
 * Les calques masqués sont ignorés. Conventions complètes : FIGMA.md.
 *
 * Options :
 *   --if-changed  ne fait rien si le fichier Figma n'a pas changé depuis la dernière synchro
 *   --dry         affiche les changements sans rien écrire
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_JSON = path.join(ROOT, "src/data/figma.generated.json");
const MEDIA_DIR = path.join(ROOT, "public/media/figma");
const MEDIA_URL = "/media/figma";
const API = (process.env.FIGMA_API_URL || "https://api.figma.com").replace(/\/$/, "");
const MAX_WIDTH = 2400;
const SCHEMA_FILE = path.join(ROOT, "scripts/figma-schema.json");

const args = new Set(process.argv.slice(2));
const DRY = args.has("--dry");
const IF_CHANGED = args.has("--if-changed");

function fail(msg) {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}

/** Accepte la clé seule ou un lien figma.com/design/<clé>/… (ou /file/). */
function fileKeyFrom(input) {
  if (!input) return null;
  const m = input.match(/figma\.com\/(?:design|file|proto)\/([A-Za-z0-9]+)/);
  return m ? m[1] : input.trim();
}

const TOKEN = process.env.FIGMA_TOKEN;
const FILE_KEY = fileKeyFrom(process.env.FIGMA_FILE || process.env.FIGMA_FILE_KEY);
if (!TOKEN) fail("FIGMA_TOKEN manquant (jeton d'accès personnel Figma, lecture seule suffit).");
if (!FILE_KEY) fail("FIGMA_FILE manquant (lien ou clé du fichier Figma).");

async function api(pathname) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(`${API}${pathname}`, { headers: { "X-Figma-Token": TOKEN } });
    if (res.status === 429 && attempt < 4) {
      const wait = Number(res.headers.get("retry-after") || 2 ** attempt * 5);
      console.log(`  Figma demande de patienter ${wait}s…`);
      await new Promise((r) => setTimeout(r, wait * 1000));
      continue;
    }
    if (res.status === 403) fail("Accès refusé par Figma : vérifiez le jeton (scope « file_content:read ») et l'accès au fichier.");
    if (res.status === 404) fail("Fichier Figma introuvable : vérifiez le lien.");
    if (!res.ok) fail(`Erreur Figma ${res.status} sur ${pathname} : ${(await res.text()).slice(0, 300)}`);
    return res.json();
  }
}

async function readPrevious() {
  try {
    return JSON.parse(await readFile(OUT_JSON, "utf8"));
  } catch {
    return { values: {} };
  }
}

/** « #projects.limbo.title  (note libre) » → « projects.limbo.title » */
function keyOf(name) {
  const m = name.trim().match(/^#([A-Za-z0-9_\-.]+)/);
  if (!m) return null;
  return m[1].replace(/^\.+|\.+$/g, "");
}

const VIDEO_RE = /^(https?:\/\/\S+|\/\S+)\.(mp4|webm|mov|m4v)(\?\S*)?$/i;
const PATH_RE = /^\/(media|cards)\/\S+$/;
/** Nom de fichier seul (« ma-video.mp4 ») : fichier déposé dans public/media/videos/. */
const FILE_RE = /^[\w\-. ()]+\.(mp4|webm|mov|m4v)$/i;
const VIDEOS_DIR = path.join(ROOT, "public/media/videos");

/** Parcourt l'arbre et relève les calques « # ». */
function collect(node, found, warnings, trail = []) {
  if (node.visible === false) return;
  const key = node.name ? keyOf(node.name) : null;
  const where = [...trail, node.name].filter(Boolean).join(" › ");
  if (key) {
    if (found.has(key)) warnings.push(`« #${key} » apparaît plusieurs fois : seul le premier calque est utilisé (${where}).`);
    else found.set(key, { node, where });
    // Un calque image peut contenir d'autres calques « # » (légende…) : on continue.
  }
  for (const child of node.children ?? []) collect(child, found, warnings, node.type === "CANVAS" ? [node.name] : trail);
}

/** Type attendu pour une clé (« text », « list », « media ») d'après scripts/figma-schema.json. */
let schema = {};
const kindOf = (key) => schema[key.replace(/\.\d+(?=\.|$)/g, ".*")];

const textOf = (node) => (node.characters ?? "").replace(/\u2028|\u2029/g, "\n").replace(/\r\n?/g, "\n").trim();

/** Valeur d'un calque texte, ou `undefined` s'il faut l'ignorer. */
function textValue(key, node, warnings) {
  const text = textOf(node);
  if (kindOf(key) !== "media") return text;
  const media = mediaFromText(key, text, warnings);
  if (media) return media;
  if (text && !/^paste the video link/i.test(text)) {
    warnings.push(`« #${key} » attend une image ou un lien vidéo (.mp4, .webm, .mov) : texte ignoré.`);
  }
  return undefined;
}

/** Média décrit par un texte (lien vidéo, nom de fichier vidéo, chemin /media/…), sinon `undefined`. */
function mediaFromText(key, text, warnings) {
  // Média décrit par un lien : vidéo (.mp4…) ou fichier déposé dans /public.
  if (VIDEO_RE.test(text)) return { type: "video", src: text, ready: true };
  if (FILE_RE.test(text)) {
    const ready = existsSync(path.join(VIDEOS_DIR, text));
    if (!ready) warnings.push(`« #${key} » : déposez « ${text} » dans public/media/videos/ (en attendant, le site garde l'emplacement réservé).`);
    const media = { type: "video", src: `/media/videos/${encodeURIComponent(text)}`, ready };
    // Image d'aperçu : même nom en .jpg / .webp à côté de la vidéo (facultatif).
    const poster = [".jpg", ".webp", ".png"].map((ext) => text.replace(/\.[^.]+$/, ext)).find((n) => existsSync(path.join(VIDEOS_DIR, n)));
    if (poster) media.poster = `/media/videos/${encodeURIComponent(poster)}`;
    return media;
  }
  if (PATH_RE.test(text)) return { type: /\.(mp4|webm|mov|m4v)$/i.test(text) ? "video" : "image", src: text, ready: true };
  return undefined;
}

const r = (v, d = 4) => Number(Number(v).toFixed(d));

/** Style d'un calque texte d'exemple (« #style.type.… ») : taille, interlignage, approche, graisse. */
function typeValue(node) {
  const s = node.style ?? {};
  const size = s.fontSize;
  if (!size) return undefined;
  const out = { size: r(size, 2) };
  // Interlignage « Auto » : on garde celui du design.
  if (s.lineHeightUnit && s.lineHeightUnit !== "INTRINSIC_%" && s.lineHeightPx) out.lineHeight = r(s.lineHeightPx / size, 3);
  if (typeof s.letterSpacing === "number") out.letterSpacing = r(s.letterSpacing / size, 4);
  if (s.fontWeight) out.weight = s.fontWeight;
  return out;
}

/** Espacement (« #style.space.… ») : hauteur du rectangle, ou nombre écrit dans un calque texte. */
function spaceValue(node) {
  if (node.type === "TEXT") {
    const n = Number(textOf(node).replace(/px$/i, "").replace(",", "."));
    return Number.isFinite(n) ? n : undefined;
  }
  const h = node.absoluteBoundingBox?.height;
  return typeof h === "number" ? r(h, 1) : undefined;
}

const RATIOS = ["16/9", "4/3", "3/2", "1/1", "4/5", "3/4", "16/10", "21/9", "9/16"];
/** Format le plus proche parmi ceux du site. */
function ratioOf(w, h) {
  if (!w || !h) return "16/9";
  const target = Math.log(w / h);
  return RATIOS.reduce((best, x) => {
    const [a, b] = x.split("/").map(Number);
    const [c, d] = best.split("/").map(Number);
    return Math.abs(Math.log(a / b) - target) < Math.abs(Math.log(c / d) - target) ? x : best;
  });
}

/** Nom de calque par défaut de Figma (« Rectangle 12 », « image 3 »…) : pas un texte alternatif. */
const DEFAULT_NAME = /^(rectangle|frame|image|group|ellipse|vector|polygon|star|union|subtract|component|instance|img|photo|picture)?[\s_-]*\d*$/i;

/** Le calque (ou un de ses enfants) contient-il une image ? Sinon c'est un emplacement vide. */
const hasImage = (n) => (n.fills ?? []).some((f) => f.type === "IMAGE" && f.visible !== false) || (n.children ?? []).some(hasImage);

const slugOf = (key) => key.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase();

async function download(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`téléchargement impossible (${res.status})`);
  return Buffer.from(await res.arrayBuffer());
}

async function main() {
  const previous = await readPrevious();
  try {
    schema = JSON.parse(await readFile(SCHEMA_FILE, "utf8"));
  } catch {
    fail("scripts/figma-schema.json introuvable : lancez d'abord `npm run figma:template`.");
  }

  console.log(`→ Lecture du fichier Figma ${FILE_KEY}…`);
  if (IF_CHANGED) {
    const head = await api(`/v1/files/${FILE_KEY}?depth=1`);
    if (head.version && head.version === previous.version) {
      console.log("✓ Aucun changement dans Figma depuis la dernière synchronisation.");
      return;
    }
  }
  const file = await api(`/v1/files/${FILE_KEY}?geometry=omit`);

  const found = new Map();
  const warnings = [];
  collect(file.document, found, warnings);
  if (found.size === 0) {
    warnings.push("Aucun calque nommé « #… » dans ce fichier : rien à synchroniser (voir FIGMA.md).");
  }

  const values = {};
  const imageNodes = []; // { key, node, where, done? }
  const lists = []; // { key, items }
  for (const [key, { node, where }] of found) {
    const kind = kindOf(key);
    if (!kind) warnings.push(`« #${key} » ne correspond à aucun contenu connu (faute de frappe ?) — ${where}. Il est appliqué tel quel.`);
    if (kind === "type") {
      const v = node.type === "TEXT" ? typeValue(node) : undefined;
      if (v) values[key] = v;
      else warnings.push(`« #${key} » doit rester un calque texte (son style règle la typographie) — ${where}.`);
      continue;
    }
    if (kind === "space") {
      const v = spaceValue(node);
      if (v !== undefined) values[key] = v;
      else warnings.push(`« #${key} » : hauteur illisible — ${where}.`);
      continue;
    }
    if (kind === "mediaList") {
      if (!node.children) {
        warnings.push(`« #${key} » doit être un cadre contenant les images — ${where}.`);
        continue;
      }
      const list = { key, items: [] };
      lists.push(list);
      for (const child of node.children) {
        if (child.visible === false) continue;
        if (child.type === "TEXT") {
          const media = mediaFromText(key, textOf(child), warnings);
          // Figma nomme un calque texte d'après son contenu : ce nom n'est alors pas un texte alternatif.
          const name = child.name.trim();
          if (media) list.items.push({ ratio: "16/9", alt: DEFAULT_NAME.test(name) || name === textOf(child) ? "" : name, ...media });
          continue; // texte d'aide : ignoré
        }
        if ((child.fills ?? []).some((f) => f.type === "VIDEO" && f.visible !== false)) {
          warnings.push(`« #${key} » contient une vidéo Figma (non téléchargeable) : remplacez-la par un calque texte avec le lien ou le nom du fichier.`);
          continue;
        }
        if (!hasImage(child)) continue;
        const slot = list.items.push(null) - 1;
        const alt = DEFAULT_NAME.test(child.name.trim()) ? "" : child.name.trim();
        imageNodes.push({
          key: `${key}.${slot}`,
          node: child,
          where: `${where} › ${child.name}`,
          done: (src, meta) => (list.items[slot] = { type: "image", src, ready: true, alt, ratio: ratioOf(meta.width, meta.height) }),
        });
      }
      continue;
    }
    if (node.type === "TEXT") {
      const v = textValue(key, node, warnings);
      if (v !== undefined) values[key] = v;
    } else {
      if (kindOf(key) && kindOf(key) !== "media") {
        warnings.push(`« #${key} » attend du texte : utilisez un calque texte — ${where}.`);
        continue;
      }
      if ((node.fills ?? []).some((f) => f.type === "VIDEO" && f.visible !== false)) {
        warnings.push(
          `« #${key} » contient une vidéo Figma : l'API Figma ne permet pas de la télécharger. ` +
            "Remplacez-la par un calque texte contenant le lien de la vidéo (voir FIGMA.md).",
        );
        continue;
      }
      if (!hasImage(node)) continue; // emplacement encore vide : on garde le média du code
      imageNodes.push({ key, node, where });
    }
  }

  // ---- Images -------------------------------------------------------------
  const written = new Set();
  if (imageNodes.length) {
    console.log(`→ Export de ${imageNodes.length} image(s)…`);
    // Image d'origine quand le calque est un simple rectangle rempli d'une image
    // (meilleure qualité) ; rendu du calque sinon (cadre composé, recadrage…).
    const fillOnly = (n) => !n.children?.length && (n.fills ?? []).filter((f) => f.visible !== false).length === 1 && n.fills.find((f) => f.visible !== false)?.type === "IMAGE";
    const originals = imageNodes.some(({ node }) => fillOnly(node)) ? (await api(`/v1/files/${FILE_KEY}/images`)).meta?.images ?? {} : {};
    const toRender = imageNodes.filter(({ node }) => !fillOnly(node) || !originals[node.fills.find((f) => f.type === "IMAGE").imageRef]);
    const rendered = {};
    for (let i = 0; i < toRender.length; i += 40) {
      const ids = toRender.slice(i, i + 40).map(({ node }) => node.id).join(",");
      Object.assign(rendered, (await api(`/v1/images/${FILE_KEY}?ids=${encodeURIComponent(ids)}&format=png&scale=2`)).images ?? {});
    }

    if (!DRY) await mkdir(MEDIA_DIR, { recursive: true });
    for (const { key, node, where, done } of imageNodes) {
      const ref = fillOnly(node) ? node.fills.find((f) => f.type === "IMAGE").imageRef : null;
      const url = (ref && originals[ref]) || rendered[node.id];
      if (!url) {
        warnings.push(`« #${key} » : Figma n'a pas pu exporter ce calque (vide ou invisible ?) — ${where}.`);
        continue;
      }
      try {
        const buf = await download(url);
        const { data: out, info } = await sharp(buf).rotate().resize({ width: MAX_WIDTH, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
        const name = `${slugOf(key)}-${createHash("sha1").update(out).digest("hex").slice(0, 8)}.webp`;
        if (!DRY) await writeFile(path.join(MEDIA_DIR, name), out);
        written.add(name);
        const src = `${MEDIA_URL}/${name}`;
        if (done) {
          done(src, info);
          continue;
        }
        const last = key.split(".").pop();
        values[key] = last === "src" || last === "poster" ? src : { type: "image", src, ready: true };
      } catch (e) {
        warnings.push(`« #${key} » : ${e.message}.`);
      }
    }
  }

  // Listes d'images : numérotées dans l'ordre du cadre, texte alternatif par défaut.
  for (const { key, items } of lists) {
    const ok = items.filter(Boolean).map((m, i) => ({ ...m, alt: m.alt || `Additional visual ${i + 1}` }));
    if (ok.length) values[key] = ok;
  }

  // ---- Bilan ----------------------------------------------------------------
  const before = previous.values ?? {};
  const sorted = Object.fromEntries(Object.keys(values).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).map((k) => [k, values[k]]));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const added = Object.keys(sorted).filter((k) => !(k in before));
  const changed = Object.keys(sorted).filter((k) => k in before && !same(before[k], sorted[k]));
  const removed = Object.keys(before).filter((k) => !(k in sorted));

  for (const w of warnings) console.warn(`  ⚠ ${w}`);
  console.log(`\n${found.size} calque(s) « # » trouvés dans « ${file.name} ».`);
  for (const k of added) console.log(`  + ${k}`);
  for (const k of changed) console.log(`  ~ ${k}`);
  for (const k of removed) console.log(`  − ${k} (retour à la valeur du code)`);
  if (!added.length && !changed.length && !removed.length) console.log("  Aucun changement de contenu.");

  if (DRY) {
    console.log("\n(--dry : rien n'a été écrit)");
    return;
  }

  // Supprime les images Figma qui ne servent plus.
  try {
    for (const f of await readdir(MEDIA_DIR)) if (!written.has(f)) await rm(path.join(MEDIA_DIR, f));
  } catch {
    /* dossier absent */
  }

  const output = { fileKey: FILE_KEY, fileName: file.name, version: file.version, lastModified: file.lastModified, values: sorted };
  await writeFile(OUT_JSON, `${JSON.stringify(output, null, 2)}\n`);
  console.log(`\n✓ ${path.relative(ROOT, OUT_JSON)} mis à jour.`);
}

main().catch((e) => fail(e.stack || String(e)));
