/**
 * ============================================================================
 *  PROFIL — informations personnelles, compétences, outils, parcours.
 *  Toutes les valeurs ci-dessous sont FACTICES : remplacez-les librement.
 * ============================================================================
 */
import type { Media } from "./projects";
import { applyFigma } from "./figma";

export const profile = {
  name: "Soheil Sharshar",
  initials: "SS",
  role: "UX Designer",
  /** Accroche courte affichée dans le hero d'accueil. */
  tagline: "Lorem ipsum dolor sit amet, consectetur adipiscing elit sed do eiusmod.",
  /** Texte d'introduction plus long (accueil). */
  intro:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus. Curabitur blandit tempus porttitor, vestibulum id ligula porta felis euismod semper. Donec ullamcorper nulla non metus auctor fringilla, maecenas faucibus mollis interdum.",
  availability: "Lorem ipsum — available from 2027",
  email: "sharsharsoheil09@gmail.com",
  /** Affiché tel quel ; `phoneHref` sert au lien tel: (format international). */
  phone: "+33 6 08 03 97 44",
  phoneHref: "tel:+33608039744",
  /** Adresse postale (une ligne par élément). */
  address: ["738 avenue de Dunkerque", "59160 Lomme, France"],
  location: "Lomme (Lille), France",
  linkedin: {
    label: "linkedin.com/in/soheil-sharshar",
    url: "https://www.linkedin.com/in/soheil-sharshar-4a8132172/",
  },
  /** Lien vers le CV : déposez le PDF dans /public/media/cv-soheil-sharshar.pdf */
  cv: { label: "Download CV (PDF)", url: "/media/cv-soheil-sharshar.pdf", ready: false },
  footerNote:
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum id ligula porta felis euismod semper.",
  copyrightYear: 2026,

  /**
   * Vidéo de fond du hero d'accueil (affichée floutée derrière le texte d'introduction).
   * Déposez le fichier dans /public/media/home/hero-background.mp4 (et une image
   * d'aperçu si possible), puis passez `ready: true`.
   */
  heroBackground: {
    type: "video",
    src: "/media/home/hero-background.mp4",
    poster: "/media/home/hero-background.jpg",
    alt: "",
    ratio: "16/9",
    label: "Background video",
    ready: false,
  } satisfies Media,

  /** Médias d'illustration du hero d'accueil (vidéos 16:9). */
  heroMedia: [
    { type: "video", src: "/media/home/showreel-01.mp4", alt: "Showreel — excerpt 1", ratio: "16/9", label: "Video — 16:9" },
    { type: "video", src: "/media/home/showreel-02.mp4", alt: "Showreel — excerpt 2", ratio: "16/9", label: "Video — 16:9" },
  ] satisfies Media[],

  about: {
    intro:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean lacinia bibendum nulla sed consectetur. Cras mattis consectetur purus sit amet fermentum. Nullam quis risus eget urna mollis ornare vel eu leo. Etiam porta sem malesuada magna mollis euismod.",
    statement: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt.",
    portrait: {
      type: "photo",
      src: "/media/about/portrait.jpg",
      alt: "Portrait of Soheil Sharshar",
      ratio: "4/5",
      label: "Photo — portrait",
    } satisfies Media,
  },
};

export type Skill = { title: string; text: string; media: Media };

/** Compétences d'UX designer (page À propos). */
export const skills: Skill[] = [
  {
    title: "UX Research",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Donec sed odio dui, cras justo odio dapibus ac facilisis in, egestas eget quam. Nulla vitae elit libero, a pharetra augue.",
    media: { type: "photo", src: "/media/about/ux-research.jpg", alt: "User research workshop", ratio: "4/3", label: "Photo" },
  },
  {
    title: "Interviews & user testing",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas sed diam eget risus varius blandit sit amet non magna. Vivamus sagittis lacus vel augue laoreet.",
    media: { type: "video", src: "/media/about/user-testing.mp4", alt: "User testing session", ratio: "16/9", label: "Video — 16:9" },
  },
  {
    title: "Information architecture",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean eu leo quam, pellentesque ornare sem lacinia quam venenatis vestibulum. Sed posuere consectetur est at lobortis.",
    media: { type: "image", src: "/media/about/information-architecture.png", alt: "Sitemap of a service", ratio: "1/1", label: "Image" },
  },
  {
    title: "Wireframing & prototyping",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce dapibus, tellus ac cursus commodo, tortor mauris condimentum nibh, ut fermentum massa justo sit amet risus.",
    media: { type: "video", src: "/media/about/prototyping.mp4", alt: "Interactive prototype", ratio: "4/5", label: "Video — 4:5" },
  },
  {
    title: "UI Design & design systems",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cum sociis natoque penatibus et magnis dis parturient montes, nascetur ridiculus mus. Integer posuere erat a ante.",
    media: { type: "render", src: "/media/about/design-system.png", alt: "Design system components", ratio: "16/10", label: "Render" },
  },
  {
    title: "Design fiction & foresight",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Vestibulum id ligula porta felis euismod semper. Curabitur blandit tempus porttitor, nullam id dolor id nibh.",
    media: { type: "render", src: "/media/about/design-fiction.png", alt: "Design fiction object", ratio: "3/4", label: "3D render" },
  },
  {
    title: "Workshop facilitation",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Etiam porta sem malesuada magna mollis euismod. Donec id elit non mi porta gravida at eget metus.",
    media: { type: "photo", src: "/media/about/workshop.jpg", alt: "Co-design workshop", ratio: "3/2", label: "Photo" },
  },
  {
    title: "Product & industrial design",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nullam quis risus eget urna mollis ornare vel eu leo. Praesent commodo cursus magna, vel scelerisque nisl.",
    media: { type: "render", src: "/media/about/product-design.png", alt: "Render of an industrial object", ratio: "1/1", label: "3D render" },
  },
];

/** Outils (badges). */
export const tools = [
  "Figma",
  "FigJam",
  "Protopie",
  "Framer",
  "Maze",
  "Dovetail",
  "Notion",
  "Miro",
  "Adobe Illustrator",
  "Adobe After Effects",
  "Blender",
  "Rhino",
  "KeyShot",
  "HTML / CSS",
];

export type TimelineItem = { period: string; title: string; place: string; text: string };

/** Parcours / formation (timeline). */
export const timeline: TimelineItem[] = [
  {
    period: "2026",
    title: "UX designer internship",
    place: "frog design — Lorem ipsum",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed posuere consectetur est at lobortis.",
  },
  {
    period: "2024 — 2026",
    title: "Master Lorem ipsum",
    place: "School of design — Lorem",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Aenean eu leo quam, pellentesque ornare.",
  },
  {
    period: "2023",
    title: "Lorem ipsum dolor",
    place: "Studio — Dolor sit amet",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Cras mattis consectetur purus sit amet.",
  },
  {
    period: "2020 — 2023",
    title: "Bachelor Lorem ipsum",
    place: "University — Consectetur",
    text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas faucibus mollis interdum.",
  },
];

// Contenu modifié depuis Figma (calques « #profile.… », « #skills.… », « #tools », « #timeline.… »).
applyFigma(profile, "profile");
applyFigma(skills, "skills");
applyFigma(tools, "tools");
applyFigma(timeline, "timeline");
