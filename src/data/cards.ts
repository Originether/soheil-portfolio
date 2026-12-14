/**
 * Jeu de cartes du portfolio (compétences & centres d'intérêt).
 *
 * Les chemins des images viennent de `cards.generated.ts` (produit par `npm run cards`).
 * Ici, on règle à la main :
 *  - l'ORDRE du paquet (= ordre le long du tracé du logo SS dans l'intro :
 *    les 10 premières sur le premier S, les 9 suivantes sur le second) ;
 *  - le NOM lisible de chaque carte ;
 *  - la CATÉGORIE (`competence` | `interet`), à compléter.
 * Une carte présente dans le dossier mais absente de cette liste est ajoutée à la fin.
 */
import {
  CARD_ASPECT,
  GENERATED_CARD_BACK,
  GENERATED_CARD_BACK_SMALL,
  generatedCards,
} from "./cards.generated";

export type CardCategory = "competence" | "interet";

export type PlayingCard = {
  /** Dérivé du nom de fichier (ex. « ux-design.png » → « ux-design »). */
  id: string;
  /** Nom lisible. */
  name: string;
  /** Face, haute qualité. */
  front: string;
  /** Face, taille intermédiaire (intro, vignettes). */
  frontSmall: string;
  /** Dos « Background », identique pour toutes les cartes. */
  back: string;
  backSmall: string;
  category?: CardCategory;
};

export { CARD_ASPECT };
export const CARD_BACK = GENERATED_CARD_BACK;
export const CARD_BACK_SMALL = GENERATED_CARD_BACK_SMALL;

type CardDetails = { name: string; category?: CardCategory };

/** Ordre du paquet + noms + catégories. (Famille imprimée sur la carte en commentaire.) */
const CARD_DETAILS: Record<string, CardDetails> = {
  adaptability: { name: "Adaptability" }, // Special
  accessibility: { name: "Accessibility" }, // Skills
  "ai-tools": { name: "AI Tools" }, // Skills
  "after-effects": { name: "After Effect" }, // Skills
  figma: { name: "Figma" }, // Skills
  "creative-phase": { name: "Creative Phase" }, // Methodology
  "ui-design": { name: "UI Design" }, // Skills
  "ux-designer-sol": { name: "UX Designer Sol" }, // Character
  "ux-explorer-sol": { name: "UX Explorer Sol" }, // Character
  "user-test": { name: "User Test" }, // Methodology
  "ux-techpack": { name: "UX Techpack" }, // Skills
  "design-research": { name: "Design Research" }, // Methodology
  "interface-design": { name: "Interface Design" }, // Skills
  management: { name: "Management" }, // Special
  saxophone: { name: "Saxophone" }, // Stuff (personnel)
  "ux-design": { name: "UX Design" }, // Skills
  "video-editing": { name: "Video editing" }, // Skills
  "ux-strategy": { name: "UX Strategy" }, // Methodology
  workshop: { name: "Workshop" }, // Methodology
};

const ACRONYMS = new Set(["ux", "ui", "ai", "3d"]);
const readable = (id: string) =>
  id
    .split("-")
    .map((w) => (ACRONYMS.has(w) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");

const order = Object.keys(CARD_DETAILS);
const rank = (id: string) => {
  const i = order.indexOf(id);
  return i === -1 ? order.length : i;
};

export const cards: PlayingCard[] = [...generatedCards]
  .sort((a, b) => rank(a.id) - rank(b.id))
  .map((c) => ({
    id: c.id,
    name: CARD_DETAILS[c.id]?.name ?? readable(c.id),
    front: c.front,
    frontSmall: c.frontSmall,
    back: CARD_BACK,
    backSmall: CARD_BACK_SMALL,
    category: CARD_DETAILS[c.id]?.category,
  }));

export const getCard = (id: string) => cards.find((c) => c.id === id);
