import { applyFigma } from "./figma";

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
    title: "Who I am",
    lines: [
      "Soheil Sharshar, UX designer.",
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
      "Sed do eiusmod tempor incididunt ut labore.",
    ],
  },
  {
    id: "cherche",
    title: "What I'm looking for",
    lines: [
      "Lorem ipsum dolor sit amet, consectetur adipiscing.",
      "Ut enim ad minim veniam, quis nostrud exercitation.",
    ],
  },
  {
    id: "jeu",
    title: "My deck of cards",
    lines: [
      "Lorem ipsum dolor sit amet, each card a skill.",
      "Duis aute irure dolor in reprehenderit in voluptate.",
    ],
  },
];

export const introLabels = {
  overline: "Portfolio — Soheil Sharshar",
  loading: "Loading",
  skip: "Skip intro",
  progressLabel: "Loading the portfolio",
};

// Contenu modifié depuis Figma (calques « #intro.… » et « #introLabels.… »).
applyFigma(introBoxes, "intro");
applyFigma(introLabels, "introLabels");
