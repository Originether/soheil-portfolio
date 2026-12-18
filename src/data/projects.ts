/**
 * ============================================================================
 *  PROJETS — source unique de vérité.
 *  Toutes les pages (accueil, My Work, pages projet, sélecteur) sont générées
 *  à partir de ce tableau. Pour ajouter / modifier un projet, éditez ici.
 *
 *  Médias : chaque média pointe vers /public/media/[slug]/...
 *  Tant que `ready` n'est pas à `true`, un placeholder est affiché.
 *  → Déposez le fichier au bon chemin puis passez `ready: true`.
 * ============================================================================
 */
import type { CSSProperties } from "react";
import { applyFigma } from "./figma";

export type MediaType = "image" | "video" | "photo" | "render";
export type MediaRatio = "16/9" | "4/3" | "3/2" | "1/1" | "4/5" | "3/4" | "16/10" | "21/9" | "9/16";

export type Media = {
  type: MediaType;
  /** Chemin du fichier dans /public (ex. "/media/limbo/hero.mp4"). */
  src: string;
  /** Texte alternatif (obligatoire, accessibilité). */
  alt: string;
  ratio: MediaRatio;
  /** Label affiché sur le placeholder (« VIDÉO — 16:9 », « RENDU 3D »…). */
  label?: string;
  /** Image d'aperçu pour les vidéos. */
  poster?: string;
  /** `true` quand le vrai fichier est présent → le placeholder disparaît. */
  ready?: boolean;
};

export type ProjectColor = {
  /** Couleur principale (fond des panneaux). */
  base: string;
  /** Variante plus foncée (dégradés, encre projet en mode clair). */
  deep: string;
  /** Variante lumineuse (détails, lueurs 3D, encre projet en mode sombre). */
  accent: string;
  /** Texte lisible sur `base` et `deep` (contraste WCAG AA vérifié). */
  onColor: string;
};

export type LogoKey = "limbo" | "duo-play" | "cyberpunk" | "prp" | "frog";

export type WorkBlock =
  | { type: "text"; title?: string; text: string }
  | { type: "image"; media: Media; caption?: string }
  | { type: "video"; media: Media; caption?: string }
  | { type: "text-image"; title?: string; text: string; media: Media }
  | { type: "gallery"; title?: string; items: Media[] };

export type Stat = { value: string; label: string };

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  year: string;
  color: ProjectColor;
  logo: LogoKey;
  /** Résumé court (cartes My Work, SEO). */
  summary: string;
  /** Accueil : « Brief ». */
  brief: string;
  /** Accueil : « Concept ». */
  concept: string;
  /** Accueil : « Mes 3 enseignements ». */
  learnings: [string, string, string];
  /** Tags du hero projet. */
  meta: { role: string; duration: string; tools: string[] };
  heroMedia: Media;
  /** Page projet : « Contexte ». */
  context: string;
  /** Page projet : « Objectifs ». */
  objectives: string[];
  /** Page projet : « Mon rôle ». */
  role: string;
  /** Chiffres clés (placeholders). */
  stats: Stat[];
  /** Page projet : « Mes travaux ». */
  workBlocks: WorkBlock[];
  /** Images supplémentaires (galerie en fin de « My work ») — ajoutées depuis Figma. */
  extraImages?: Media[];
  /** Page projet : galerie des rendus finaux. */
  renders: Media[];
  conclusion: string;
  /** Page projet : « Mes apprentissages » (3 à 5 points). */
  takeaways: string[];
};

const m = (slug: string) => (file: string) => `/media/${slug}/${file}`;

// ---------------------------------------------------------------------------
// 01 — LIMBO
// ---------------------------------------------------------------------------
const limbo = m("limbo");
const LIMBO: Project = {
  slug: "limbo",
  title: "Limbo",
  subtitle: "An app for freediving",
  year: "2025",
  color: { base: "#0E2A47", deep: "#081A2E", accent: "#5FB4F0", onColor: "#F2F7FC" },
  logo: "limbo",
  summary: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus.",
  brief:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean lacinia bibendum nulla sed consectetur, cras mattis consectetur purus sit amet fermentum.",
  concept:
    "Nullam quis risus eget urna mollis ornare vel eu leo. Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor.",
  learnings: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Donec ullamcorper nulla non metus auctor fringilla.",
    "Maecenas faucibus mollis interdum, sed posuere consectetur.",
  ],
  meta: { role: "UX / UI designer", duration: "12 weeks", tools: ["Figma", "Protopie", "Dovetail"] },
  heroMedia: { type: "video", src: limbo("hero.mp4"), alt: "Freediver — mood", ratio: "16/9", label: "Mood video — 16:9" },
  context:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras justo odio, dapibus ac facilisis in, egestas eget quam. Donec id elit non mi porta gravida at eget metus. Morbi leo risus, porta ac consectetur ac, vestibulum at eros. Vestibulum id ligula porta felis euismod semper.",
  objectives: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Etiam porta sem malesuada magna mollis euismod.",
    "Cras mattis consectetur purus sit amet fermentum.",
    "Aenean eu leo quam, pellentesque ornare sem lacinia.",
  ],
  role:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Curabitur blandit tempus porttitor.",
  stats: [
    { value: "00", label: "Lorem ipsum" },
    { value: "+00 %", label: "Dolor sit amet" },
    { value: "0", label: "Consectetur" },
  ],
  workBlocks: [
    {
      type: "text",
      title: "Research",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed posuere consectetur est at lobortis. Donec sed odio dui. Maecenas sed diam eget risus varius blandit sit amet non magna. Cum sociis natoque penatibus et magnis dis parturient montes.",
    },
    {
      type: "text-image",
      title: "User journey",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla vitae elit libero, a pharetra augue. Fusce dapibus, tellus ac cursus commodo, tortor mauris condimentum nibh, ut fermentum massa justo sit amet risus.",
      media: { type: "image", src: limbo("journey.png"), alt: "User journey map", ratio: "4/3", label: "Image — 4:3" },
    },
    {
      type: "text-image",
      title: "Prototyping",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum id ligula porta felis euismod semper. Etiam porta sem malesuada magna mollis euismod. Donec ullamcorper nulla non metus auctor fringilla.",
      media: { type: "video", src: limbo("prototype.mp4"), alt: "Interactive prototype of the app", ratio: "4/5", label: "Video — 4:5" },
    },
    {
      type: "video",
      media: { type: "video", src: limbo("walkthrough.mp4"), alt: "App walkthrough", ratio: "16/9", label: "Video — 16:9" },
      caption: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    },
    {
      type: "gallery",
      title: "Key screens",
      items: [
        { type: "image", src: limbo("screen-01.png"), alt: "Home screen", ratio: "9/16", label: "Screen" },
        { type: "image", src: limbo("screen-02.png"), alt: "Breathing screen", ratio: "9/16", label: "Screen" },
        { type: "image", src: limbo("screen-03.png"), alt: "Dive tracking screen", ratio: "9/16", label: "Screen" },
      ],
    },
  ],
  renders: [
    { type: "render", src: limbo("render-01.png"), alt: "Final render 1", ratio: "16/10", label: "Final render" },
    { type: "render", src: limbo("render-02.png"), alt: "Final render 2", ratio: "4/5", label: "Final render" },
    { type: "render", src: limbo("render-03.png"), alt: "Final render 3", ratio: "4/5", label: "Final render" },
  ],
  conclusion:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas faucibus mollis interdum. Cras mattis consectetur purus sit amet fermentum. Aenean lacinia bibendum nulla sed consectetur. Duis mollis, est non commodo luctus, nisi erat porttitor ligula.",
  takeaways: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Integer posuere erat a ante venenatis dapibus posuere.",
    "Curabitur blandit tempus porttitor, nullam quis risus.",
    "Vivamus sagittis lacus vel augue laoreet rutrum.",
  ],
};

// ---------------------------------------------------------------------------
// 02 — DUO PLAY
// ---------------------------------------------------------------------------
const duo = m("duo-play");
const DUO_PLAY: Project = {
  slug: "duo-play",
  title: "Duo Play",
  subtitle: "A brand-new ping-pong table",
  year: "2025",
  // Base légèrement assombrie (#8C6A12 → #836312) pour garantir le contraste AA du texte clair.
  color: { base: "#836312", deep: "#5A4309", accent: "#F7CE5B", onColor: "#FFF8E6" },
  logo: "duo-play",
  summary: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras mattis consectetur purus sit amet.",
  brief:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed posuere consectetur est at lobortis, donec sed odio dui vehicula ut id elit.",
  concept:
    "Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Etiam porta sem malesuada magna mollis.",
  learnings: [
    "Fusce dapibus, tellus ac cursus commodo tortor mauris.",
    "Nulla vitae elit libero, a pharetra augue mollis.",
    "Aenean eu leo quam, pellentesque ornare sem lacinia.",
  ],
  meta: { role: "Product designer", duration: "16 weeks", tools: ["Rhino", "KeyShot", "Figma"] },
  heroMedia: { type: "video", src: duo("hero.mp4"), alt: "Ping-pong game — mood", ratio: "16/9", label: "Mood video — 16:9" },
  context:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec ullamcorper nulla non metus auctor fringilla. Vestibulum id ligula porta felis euismod semper. Praesent commodo cursus magna, vel scelerisque nisl consectetur et. Cras mattis consectetur purus sit amet fermentum.",
  objectives: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Maecenas sed diam eget risus varius blandit.",
    "Donec id elit non mi porta gravida at eget metus.",
  ],
  role:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam id dolor id nibh ultricies vehicula ut id elit. Morbi leo risus, porta ac consectetur ac, vestibulum at eros.",
  stats: [
    { value: "00", label: "Lorem ipsum" },
    { value: "0", label: "Dolor sit" },
    { value: "00 %", label: "Amet consectetur" },
  ],
  workBlocks: [
    {
      type: "text-image",
      title: "Observation",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean lacinia bibendum nulla sed consectetur. Duis mollis, est non commodo luctus, nisi erat porttitor ligula, eget lacinia odio sem nec elit.",
      media: { type: "photo", src: duo("observation.jpg"), alt: "Observing players", ratio: "3/2", label: "Photo — 3:2" },
    },
    {
      type: "gallery",
      title: "Sketches & mock-ups",
      items: [
        { type: "image", src: duo("sketch-01.jpg"), alt: "Sketch 1", ratio: "1/1", label: "Sketch" },
        { type: "image", src: duo("sketch-02.jpg"), alt: "Sketch 2", ratio: "1/1", label: "Sketch" },
        { type: "photo", src: duo("mockup-01.jpg"), alt: "Volume mock-up", ratio: "1/1", label: "Photo" },
        { type: "photo", src: duo("mockup-02.jpg"), alt: "Full-scale mock-up", ratio: "1/1", label: "Photo" },
      ],
    },
    {
      type: "text",
      title: "Iterations",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras justo odio, dapibus ac facilisis in, egestas eget quam. Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Maecenas faucibus mollis interdum.",
    },
    {
      type: "text-image",
      title: "Usability tests",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam porta sem malesuada magna mollis euismod. Curabitur blandit tempus porttitor. Integer posuere erat a ante venenatis dapibus.",
      media: { type: "video", src: duo("test.mp4"), alt: "Usability test of the prototype", ratio: "16/9", label: "Video — 16:9" },
    },
    {
      type: "image",
      media: { type: "render", src: duo("exploded.png"), alt: "Exploded view of the table", ratio: "21/9", label: "3D render — 21:9" },
      caption: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    },
  ],
  renders: [
    { type: "render", src: duo("render-01.png"), alt: "Final render 1", ratio: "16/10", label: "3D render" },
    { type: "render", src: duo("render-02.png"), alt: "Final render 2", ratio: "4/5", label: "3D render" },
    { type: "render", src: duo("render-03.png"), alt: "Final render 3", ratio: "4/5", label: "3D render" },
  ],
  conclusion:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nulla vitae elit libero, a pharetra augue. Sed posuere consectetur est at lobortis. Donec sed odio dui. Nullam quis risus eget urna mollis ornare vel eu leo.",
  takeaways: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Etiam porta sem malesuada magna mollis euismod.",
    "Donec ullamcorper nulla non metus auctor fringilla.",
  ],
};

// ---------------------------------------------------------------------------
// 03 — CYBERPUNK
// ---------------------------------------------------------------------------
const cyb = m("cyberpunk");
const CYBERPUNK: Project = {
  slug: "cyberpunk",
  title: "Cyberpunk",
  subtitle: "A design fiction project",
  year: "2024",
  color: { base: "#6E1220", deep: "#43091A", accent: "#FF5C77", onColor: "#FFF0F2" },
  logo: "cyberpunk",
  summary: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum id ligula porta felis euismod.",
  brief:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec id elit non mi porta gravida at eget metus, fusce dapibus tellus ac cursus.",
  concept:
    "Maecenas sed diam eget risus varius blandit sit amet non magna. Integer posuere erat a ante venenatis dapibus posuere velit.",
  learnings: [
    "Cras justo odio, dapibus ac facilisis in egestas.",
    "Morbi leo risus, porta ac consectetur ac vestibulum.",
    "Praesent commodo cursus magna, vel scelerisque nisl.",
  ],
  meta: { role: "Design fiction designer", duration: "8 weeks", tools: ["Blender", "After Effects", "Figma"] },
  heroMedia: { type: "video", src: cyb("hero.mp4"), alt: "Neon city — mood", ratio: "16/9", label: "Mood video — 16:9" },
  context:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean eu leo quam. Pellentesque ornare sem lacinia quam venenatis vestibulum. Nullam id dolor id nibh ultricies vehicula ut id elit. Curabitur blandit tempus porttitor.",
  objectives: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Vivamus sagittis lacus vel augue laoreet rutrum.",
    "Nulla vitae elit libero, a pharetra augue.",
    "Donec sed odio dui, cras mattis consectetur.",
  ],
  role:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam porta sem malesuada magna mollis euismod. Cras mattis consectetur purus sit amet fermentum.",
  stats: [
    { value: "0", label: "Lorem ipsum" },
    { value: "00", label: "Dolor sit amet" },
    { value: "000", label: "Consectetur" },
  ],
  workBlocks: [
    {
      type: "text",
      title: "Speculative scenario",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas faucibus mollis interdum. Morbi leo risus, porta ac consectetur ac, vestibulum at eros. Praesent commodo cursus magna, vel scelerisque nisl consectetur et.",
    },
    {
      type: "video",
      media: { type: "video", src: cyb("film.mp4"), alt: "Design fiction short film", ratio: "21/9", label: "Video — 21:9" },
      caption: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    },
    {
      type: "text-image",
      title: "Diegetic objects",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Donec ullamcorper nulla non metus auctor fringilla.",
      media: { type: "render", src: cyb("prop.png"), alt: "Fictional object", ratio: "1/1", label: "3D render — 1:1" },
    },
    {
      type: "gallery",
      title: "Visual world",
      items: [
        { type: "render", src: cyb("world-01.png"), alt: "World 1", ratio: "3/4", label: "Render" },
        { type: "render", src: cyb("world-02.png"), alt: "World 2", ratio: "3/4", label: "Render" },
        { type: "render", src: cyb("world-03.png"), alt: "World 3", ratio: "3/4", label: "Render" },
      ],
    },
  ],
  renders: [
    { type: "render", src: cyb("render-01.png"), alt: "Final render 1", ratio: "16/10", label: "Final render" },
    { type: "render", src: cyb("render-02.png"), alt: "Final render 2", ratio: "4/5", label: "Final render" },
    { type: "render", src: cyb("render-03.png"), alt: "Final render 3", ratio: "4/5", label: "Final render" },
  ],
  conclusion:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus posuere velit aliquet. Vestibulum id ligula porta felis euismod semper. Etiam porta sem malesuada magna mollis euismod.",
  takeaways: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Cras mattis consectetur purus sit amet fermentum.",
    "Aenean lacinia bibendum nulla sed consectetur.",
    "Nullam quis risus eget urna mollis ornare vel eu leo.",
    "Maecenas sed diam eget risus varius blandit.",
  ],
};

// ---------------------------------------------------------------------------
// 04 — PRP
// ---------------------------------------------------------------------------
const prp = m("prp");
const PRP: Project = {
  slug: "prp",
  title: "PRP",
  subtitle: "Personal research project (master's thesis equivalent)",
  year: "2026",
  color: { base: "#1B4332", deep: "#0E2A1F", accent: "#6FD3A0", onColor: "#EEF8F2" },
  logo: "prp",
  summary: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean lacinia bibendum nulla sed.",
  brief:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Praesent commodo cursus magna, vel scelerisque nisl consectetur et vivamus.",
  concept:
    "Duis mollis, est non commodo luctus, nisi erat porttitor ligula, eget lacinia odio sem nec elit. Sed posuere consectetur est.",
  learnings: [
    "Vestibulum id ligula porta felis euismod semper.",
    "Cum sociis natoque penatibus et magnis dis parturient.",
    "Etiam porta sem malesuada magna mollis euismod.",
  ],
  meta: { role: "UX researcher", duration: "1 year", tools: ["Dovetail", "Miro", "Notion"] },
  heroMedia: { type: "video", src: prp("hero.mp4"), alt: "Research — mood", ratio: "16/9", label: "Mood video — 16:9" },
  context:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas sed diam eget risus varius blandit sit amet non magna. Donec id elit non mi porta gravida at eget metus. Nulla vitae elit libero, a pharetra augue. Cras justo odio, dapibus ac facilisis in.",
  objectives: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Integer posuere erat a ante venenatis dapibus.",
    "Curabitur blandit tempus porttitor.",
  ],
  role:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce dapibus, tellus ac cursus commodo, tortor mauris condimentum nibh, ut fermentum massa justo sit amet risus.",
  stats: [
    { value: "00", label: "Interviews" },
    { value: "000", label: "Lorem ipsum" },
    { value: "0", label: "Dolor sit" },
  ],
  workBlocks: [
    {
      type: "text",
      title: "Research question",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam porta sem malesuada magna mollis euismod. Cras mattis consectetur purus sit amet fermentum. Donec ullamcorper nulla non metus auctor fringilla. Vestibulum id ligula porta felis euismod semper.",
    },
    {
      type: "text-image",
      title: "Methodology",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean eu leo quam. Pellentesque ornare sem lacinia quam venenatis vestibulum. Sed posuere consectetur est at lobortis.",
      media: { type: "image", src: prp("method.png"), alt: "Methodology diagram", ratio: "4/3", label: "Image — 4:3" },
    },
    {
      type: "text-image",
      title: "Analysis",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam id dolor id nibh ultricies vehicula ut id elit. Morbi leo risus, porta ac consectetur ac, vestibulum at eros.",
      media: { type: "image", src: prp("affinity.png"), alt: "Affinity diagram", ratio: "16/10", label: "Image — 16:10" },
    },
    {
      type: "image",
      media: { type: "image", src: prp("framework.png"), alt: "Conceptual framework", ratio: "21/9", label: "Image — 21:9" },
      caption: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    },
  ],
  renders: [
    { type: "render", src: prp("render-01.png"), alt: "Final deliverable 1", ratio: "16/10", label: "Deliverable" },
    { type: "image", src: prp("render-02.png"), alt: "Final deliverable 2", ratio: "4/5", label: "Deliverable" },
    { type: "image", src: prp("render-03.png"), alt: "Final deliverable 3", ratio: "4/5", label: "Deliverable" },
  ],
  conclusion:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras mattis consectetur purus sit amet fermentum. Donec sed odio dui. Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Curabitur blandit tempus porttitor.",
  takeaways: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Sed posuere consectetur est at lobortis.",
    "Maecenas faucibus mollis interdum.",
    "Donec id elit non mi porta gravida at eget metus.",
  ],
};

// ---------------------------------------------------------------------------
// 05 — FROG DESIGN
// ---------------------------------------------------------------------------
const frog = m("frog");
const FROG: Project = {
  slug: "frog",
  title: "frog design",
  subtitle: "UX designer internship",
  year: "2026",
  color: { base: "#3B1F5C", deep: "#231138", accent: "#B794F4", onColor: "#F5F0FC" },
  logo: "frog",
  summary: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam quis risus eget urna mollis.",
  brief:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur blandit tempus porttitor, vestibulum id ligula porta felis euismod.",
  concept:
    "Aenean lacinia bibendum nulla sed consectetur. Fusce dapibus, tellus ac cursus commodo, tortor mauris condimentum nibh.",
  learnings: [
    "Donec sed odio dui, nulla vitae elit libero.",
    "Maecenas faucibus mollis interdum, morbi leo risus.",
    "Integer posuere erat a ante venenatis dapibus.",
  ],
  meta: { role: "UX designer (intern)", duration: "6 months", tools: ["Figma", "FigJam", "Maze"] },
  heroMedia: { type: "video", src: frog("hero.mp4"), alt: "Studio — mood", ratio: "16/9", label: "Mood video — 16:9" },
  context:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vivamus sagittis lacus vel augue laoreet rutrum faucibus dolor auctor. Duis mollis, est non commodo luctus, nisi erat porttitor ligula, eget lacinia odio sem nec elit.",
  objectives: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Cras justo odio, dapibus ac facilisis in.",
    "Vestibulum id ligula porta felis euismod semper.",
  ],
  role:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean eu leo quam. Pellentesque ornare sem lacinia quam venenatis vestibulum. Donec ullamcorper nulla non metus.",
  stats: [
    { value: "0", label: "Lorem ipsum" },
    { value: "00", label: "Dolor sit amet" },
    { value: "0", label: "Consectetur" },
  ],
  workBlocks: [
    {
      type: "text-image",
      title: "Workshops",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam porta sem malesuada magna mollis euismod. Nulla vitae elit libero, a pharetra augue. Maecenas sed diam eget risus varius blandit.",
      media: { type: "photo", src: frog("workshop.jpg"), alt: "Studio workshop", ratio: "3/2", label: "Photo — 3:2" },
    },
    {
      type: "text",
      title: "Synthesis",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Praesent commodo cursus magna, vel scelerisque nisl consectetur et.",
    },
    {
      type: "gallery",
      title: "Deliverables",
      items: [
        { type: "image", src: frog("deliverable-01.png"), alt: "Deliverable 1", ratio: "4/3", label: "Image" },
        { type: "image", src: frog("deliverable-02.png"), alt: "Deliverable 2", ratio: "4/3", label: "Image" },
      ],
    },
    {
      type: "text-image",
      title: "Prototype",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec id elit non mi porta gravida at eget metus. Integer posuere erat a ante venenatis dapibus posuere velit aliquet.",
      media: { type: "video", src: frog("prototype.mp4"), alt: "High-fidelity prototype", ratio: "16/9", label: "Video — 16:9" },
    },
  ],
  renders: [
    { type: "render", src: frog("render-01.png"), alt: "Final render 1", ratio: "16/10", label: "Final render" },
    { type: "image", src: frog("render-02.png"), alt: "Final render 2", ratio: "4/5", label: "Final render" },
    { type: "image", src: frog("render-03.png"), alt: "Final render 3", ratio: "4/5", label: "Final render" },
  ],
  conclusion:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam porta sem malesuada magna mollis euismod. Nullam quis risus eget urna mollis ornare vel eu leo. Sed posuere consectetur est at lobortis.",
  takeaways: [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
    "Vivamus sagittis lacus vel augue laoreet rutrum.",
    "Cras mattis consectetur purus sit amet fermentum.",
  ],
};

/** Ordre d'affichage des projets (accueil, My Work, navigation). */
export const projects: Project[] = [LIMBO, DUO_PLAY, CYBERPUNK, PRP, FROG].map((p) =>
  // Contenu modifié depuis Figma (calques « #projects.<slug>.… ») — voir FIGMA.md.
  applyFigma(p, `projects.${p.slug}`),
);

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export function getAdjacentProjects(slug: string) {
  const i = projects.findIndex((p) => p.slug === slug);
  const n = projects.length;
  return {
    prev: projects[(i - 1 + n) % n],
    next: projects[(i + 1) % n],
  };
}

/** Variables CSS d'un projet, à poser en style inline avec `data-project`. */
export function projectCssVars(p: Project): CSSProperties {
  return {
    "--p-base": p.color.base,
    "--p-deep": p.color.deep,
    "--p-accent": p.color.accent,
    "--p-on": p.color.onColor,
  } as CSSProperties;
}
