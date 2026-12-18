// Plugin Figma « Soheil Portfolio — Content ».
// Source : scripts/figma-plugin.src.js — `npm run figma:template` y injecte les données du site
// et écrit figma-plugin/code.js (ne pas modifier ce dernier à la main).
//
// À chaque lancement, le plugin crée ou complète deux pages :
//   « Portfolio — Content » : un cadre par section, un calque « #… » par contenu,
//                             et un cadre « images supplémentaires » par projet ;
//   « Portfolio — Styles »  : un exemple par style de texte et un rectangle par espacement.
// Les calques déjà présents ne sont jamais modifiés : seuls les manquants sont ajoutés.

/* global figma, DATA */
const { ENTRIES, LISTS, TYPES, SPACES } = DATA;
const CONTENT_PAGE = "Portfolio — Content";
const STYLE_PAGE = "Portfolio — Styles";
const GREY = [{ type: "SOLID", color: { r: 0.55, g: 0.55, b: 0.55 } }];
const BLUE = [{ type: "SOLID", color: { r: 0.2, g: 0.35, b: 0.9 } }];

const WEIGHT_STYLES = {
  100: ["Thin"],
  200: ["ExtraLight", "Extra Light"],
  300: ["Light"],
  400: ["Regular"],
  500: ["Medium"],
  600: ["SemiBold", "Semi Bold"],
  700: ["Bold"],
  800: ["ExtraBold", "Extra Bold"],
  900: ["Black"],
};

let available = [];
/** Police la plus proche disponible dans Figma (sinon Inter). */
async function font(family, weight) {
  const styles = WEIGHT_STYLES[weight] || ["Regular"];
  for (const fam of [family, "Inter"]) {
    for (const style of styles) {
      if (available.some((f) => f.fontName.family === fam && f.fontName.style === style)) {
        const name = { family: fam, style };
        await figma.loadFontAsync(name);
        return name;
      }
    }
  }
  const fallback = { family: "Inter", style: "Regular" };
  await figma.loadFontAsync(fallback);
  return fallback;
}

function keyOf(name) {
  const m = String(name || "").trim().match(/^#([A-Za-z0-9_\-.]+)/);
  return m ? m[1].replace(/^\.+|\.+$/g, "") : null;
}

function label(key) {
  return key.split(".").slice(-2).join(" › ");
}

/** Page existante (ou créée) et clés « # » déjà présentes. */
async function ensurePage(name) {
  let page = figma.root.children.find((p) => p.name === name);
  const created = !page;
  if (!page) {
    page = figma.createPage();
    page.name = name;
  }
  const keys = new Set(page.findAll((n) => !!keyOf(n.name)).map((n) => keyOf(n.name)));
  return { page, created, keys };
}

/** Cadre vertical (une section) : retrouvé par son nom, sinon créé à droite des autres. */
function column(page, name, width) {
  const found = page.children.find((n) => n.type === "FRAME" && n.name === name);
  if (found) return found;
  const frame = figma.createFrame();
  frame.name = name;
  frame.layoutMode = "VERTICAL";
  frame.primaryAxisSizingMode = "AUTO";
  frame.counterAxisSizingMode = "FIXED";
  frame.resize(width, 100);
  frame.paddingTop = frame.paddingBottom = frame.paddingLeft = frame.paddingRight = 48;
  frame.itemSpacing = 10;
  frame.fills = [{ type: "SOLID", color: { r: 1, g: 1, b: 1 } }];
  const right = page.children.reduce((m, n) => Math.max(m, n.x + n.width), -80);
  frame.x = right + 80;
  frame.y = 0;
  page.appendChild(frame);
  return frame;
}

function text(chars, size, fontName, fills) {
  const t = figma.createText();
  t.fontName = fontName;
  t.fontSize = size;
  t.characters = chars;
  if (fills) t.fills = fills;
  return t;
}

function stretch(parent, node) {
  parent.appendChild(node);
  node.layoutAlign = "STRETCH";
  if (node.type === "TEXT") node.textAutoResize = "HEIGHT";
}

async function buildContent() {
  const { page, created, keys } = await ensurePage(CONTENT_PAGE);
  const inter = await font("Inter", 400);
  const interBold = await font("Inter", 700);
  let added = 0;

  const groups = [];
  for (const e of ENTRIES.concat(LISTS)) {
    let g = groups.find((x) => x.name === e.group);
    if (!g) groups.push((g = { name: e.group, items: [] }));
    g.items.push(e);
  }

  for (const g of groups) {
    const missing = g.items.filter((e) => !keys.has(e.key));
    if (!missing.length) continue;
    const frame = column(page, g.name, 720);
    if (!frame.children.length) {
      const title = text(g.name, 32, interBold);
      title.name = "Section title (not synced)";
      frame.appendChild(title);
    }
    for (const e of missing) {
      const cap = text(e.kind === "mediaList" ? "Extra images" : label(e.key) + (e.kind === "list" ? "  (one per line)" : ""), 11, inter, GREY);
      cap.name = "Label (not synced)";
      stretch(frame, cap);

      if (e.kind === "mediaList") {
        const box = figma.createFrame();
        box.name = "#" + e.key;
        box.layoutMode = "HORIZONTAL";
        box.layoutWrap = "WRAP";
        box.primaryAxisSizingMode = "FIXED";
        box.counterAxisSizingMode = "AUTO";
        box.resize(624, 120);
        box.paddingTop = box.paddingBottom = box.paddingLeft = box.paddingRight = 16;
        box.itemSpacing = 12;
        box.counterAxisSpacing = 12;
        box.cornerRadius = 12;
        box.fills = [{ type: "SOLID", color: { r: 0.97, g: 0.97, b: 0.97 } }];
        box.strokes = [{ type: "SOLID", color: { r: 0.7, g: 0.7, b: 0.7 } }];
        box.dashPattern = [6, 4];
        const hint = text(
          "Drop as many images as you want in this frame: they appear as a gallery at the end of the project page, in this order. " +
            "For a video, add a text layer with the file name (clip.mp4) or its link. Delete an image to remove it from the site.",
          12,
          inter,
          GREY,
        );
        hint.name = "Hint (not synced)";
        hint.resize(592, hint.height);
        hint.textAutoResize = "HEIGHT";
        box.appendChild(hint);
        stretch(frame, box);
        added++;
        continue;
      }
      if (e.kind === "media" && !e.video) {
        const rect = figma.createRectangle();
        rect.name = "#" + e.key;
        rect.resize(624, Math.round(624 * e.h));
        rect.cornerRadius = 12;
        rect.fills = [{ type: "SOLID", color: { r: 0.92, g: 0.92, b: 0.92 } }];
        frame.appendChild(rect);
        added++;
        continue;
      }
      const isTitle = /title$/.test(e.key);
      const t = text(
        e.kind === "media" ? e.src || "Paste the video link (.mp4) here" : String(e.text) || " ",
        e.kind === "media" ? 13 : isTitle ? 22 : 15,
        isTitle ? interBold : inter,
        e.kind === "media" ? BLUE : undefined,
      );
      t.name = "#" + e.key;
      stretch(frame, t);
      added++;
    }
  }
  return { page, created, added };
}

async function buildStyles() {
  const { page, created, keys } = await ensurePage(STYLE_PAGE);
  const inter = await font("Inter", 400);
  const interBold = await font("Inter", 700);
  let added = 0;

  if (!page.children.find((n) => n.name === "How it works (not synced)")) {
    const note = column(page, "How it works (not synced)", 560);
    note.appendChild(text("How it works", 28, interBold));
    const body = text(
      "Typography — select a sample and change its font size, line height, letter spacing or weight in the right panel. " +
        "Sizes are for a 1440 px screen: smaller screens follow the same proportions. " +
        "Changing the font family or the sample text has no effect.\n\n" +
        "Spacing — change the height of a green rectangle: its height is the space, in px, on a 1440 px screen. " +
        "A height of 0 removes the space.\n\n" +
        "Keep the layer names (#style.…). Delete a layer to go back to the original value.",
      14,
      inter,
    );
    stretch(note, body);
  }

  const typeMissing = TYPES.filter((t) => !keys.has("style.type." + t.key));
  if (typeMissing.length) {
    const frame = column(page, "Typography", 1200);
    if (!frame.children.length) frame.appendChild(text("Typography", 32, interBold));
    for (const t of typeMissing) {
      const cap = text(t.label + " — " + t.size + " px", 12, inter, GREY);
      cap.name = "Label (not synced)";
      stretch(frame, cap);
      const sample = text(t.sample, t.size, await font(t.family === "display" ? "Raleway" : "Lato", t.weight));
      sample.name = "#style.type." + t.key;
      sample.lineHeight = { unit: "PERCENT", value: Math.round(t.lineHeight * 1000) / 10 };
      sample.letterSpacing = { unit: "PERCENT", value: Math.round(t.letterSpacing * 1000) / 10 };
      if (t.uppercase) sample.textCase = "UPPER";
      stretch(frame, sample);
      added++;
    }
  }

  const spaceMissing = SPACES.filter((s) => !keys.has("style.space." + s.key));
  if (spaceMissing.length) {
    const frame = column(page, "Spacing", 720);
    if (!frame.children.length) frame.appendChild(text("Spacing", 32, interBold));
    for (const s of spaceMissing) {
      const cap = text(s.label + " — original: " + s.size + " px", 12, inter, GREY);
      cap.name = "Label (not synced)";
      stretch(frame, cap);
      const rect = figma.createRectangle();
      rect.name = "#style.space." + s.key;
      rect.resize(240, Math.max(s.size, 0.01));
      rect.fills = [{ type: "SOLID", color: { r: 0.45, g: 0.75, b: 0.6 }, opacity: 0.55 }];
      frame.appendChild(rect);
      added++;
    }
  }
  return { page, created, added };
}

async function run() {
  await figma.loadAllPagesAsync();
  available = await figma.listAvailableFontsAsync();
  const content = await buildContent();
  const styles = await buildStyles();

  const target = styles.created || styles.added ? styles.page : content.page;
  await figma.setCurrentPageAsync(target);
  figma.viewport.scrollAndZoomIntoView(target.children);
  const parts = [];
  parts.push(content.created ? "Content page created" : content.added ? "Content: " + content.added + " added" : "Content up to date");
  parts.push(styles.created ? "Styles page created" : styles.added ? "Styles: " + styles.added + " added" : "Styles up to date");
  figma.notify(parts.join(" · ") + ". Existing layers were not changed.", { timeout: 6000 });
  figma.closePlugin();
}

run().catch((err) => {
  figma.notify("Error: " + err.message, { error: true });
  figma.closePlugin();
});
