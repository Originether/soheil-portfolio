/**
 * Textes de l'écran d'introduction.
 * Chaque élément de `lines` est révélé l'un après l'autre (une phrase courte par ligne).
 */
export type IntroBox = {
  id: string;
  title: string;
  lines: string[];
};

export const introBoxes: IntroBox[] = [
  {
    id: "qui",
    title: "Qui je suis",
    lines: [
      "Soheil Sharshar, UX designer.",
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      "Sed do eiusmod tempor incididunt ut labore.",
    ],
  },
  {
    id: "cherche",
    title: "Ce que je cherche",
    lines: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing.",
      "Ut enim ad minim veniam, quis nostrud exercitation.",
    ],
  },
  {
    id: "jeu",
    title: "Mon jeu de cartes",
    lines: [
      "Lorem ipsum dolor sit amet, chaque carte une compétence.",
      "Duis aute irure dolor in reprehenderit in voluptate.",
    ],
  },
];

export const introLabels = {
  overline: "Portfolio — Soheil Sharshar",
  loading: "Chargement",
  skip: "Passer l'intro",
  progressLabel: "Chargement du portfolio",
};
