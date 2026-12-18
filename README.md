# Portfolio — Soheil Sharshar, UX Designer

Site portfolio créatif : Next.js (App Router) + TypeScript, Tailwind CSS v4,
Framer Motion, GSAP + ScrollTrigger, Lenis, React Three Fiber (logos 3D procéduraux),
react-hook-form + zod.

Tout le contenu est piloté par deux fichiers de données : **`src/data/projects.ts`**
et **`src/data/profile.ts`**.

Le site est **en anglais** (`<html lang="en">`, textes, libellés d'accessibilité, messages
du formulaire). Cette documentation reste en français.

---

## 1. Lancer le projet

Prérequis : Node.js ≥ 20.

```bash
npm install
```

```bash
npm run dev
```

Le site est servi sur http://localhost:3000.

| Commande        | Rôle                                         |
| --------------- | -------------------------------------------- |
| `npm run dev`   | Serveur de développement                     |
| `npm run build` | Build de production (toutes les pages sont statiques) |
| `npm start`     | Sert le build de production                  |
| `npm run lint`  | ESLint (règles Next.js + React Compiler)     |
| `npm run cards` | Optimise les cartes à jouer (voir § 9)       |

---

## 2. Pages

| Route            | Contenu                                                                 |
| ---------------- | ----------------------------------------------------------------------- |
| `/`              | Hero sur vidéo de fond floutée, défilement épinglé des 5 projets, contact |
| `/work`          | Sélection des projets (cartes couleur + logos 3D)                       |
| `/work/[slug]`   | Template projet commun (généré pour chaque entrée de `projects.ts`)     |
| `/about`         | Présentation, compétences, outils, parcours (fond vert / noir à sphères) |
| `/contact`       | Coordonnées + formulaire                                                |

---

## 3. Modifier les textes

> **Depuis Figma** : textes, images et vidéos peuvent aussi être modifiés directement dans
> un fichier Figma, et le site se met à jour automatiquement. Mode d'emploi :
> [FIGMA.md](FIGMA.md). Les valeurs venant de Figma sont prioritaires sur celles du code.

### Projets — `src/data/projects.ts`
Chaque projet est un objet `Project` du tableau `projects` (l'ordre du tableau = l'ordre d'affichage) :

- `title`, `subtitle`, `year`, `summary`
- Accueil : `brief`, `concept`, `learnings` (exactement 3 entrées)
- Page projet : `meta` (rôle, durée, outils), `context`, `objectives[]`, `role`, `stats[]`,
  `workBlocks[]`, `renders[]`, `conclusion`, `takeaways[]` (3 à 5)

Les blocs de `workBlocks` peuvent être de type :
`text` · `image` · `video` · `text-image` (alterne automatiquement gauche/droite) · `gallery`.

Pour **ajouter un projet**, ajoutez un objet au tableau : la page `/work/<slug>`, la carte,
le panneau d'accueil, la navigation et le sélecteur sont générés automatiquement.
Choisissez son `logo` parmi `limbo | duo-play | cyberpunk | prp | frog`, ou créez un nouveau
composant dans `src/components/three/` et déclarez-le dans `logos.tsx` et `LogoFallback.tsx`.

### Profil — `src/data/profile.ts`
Nom, accroche, introduction, e-mail, téléphone (`phone` affiché + `phoneHref` pour le lien), adresse postale (`address`), LinkedIn, CV, médias du hero,
textes de la page À propos, `skills` (compétences), `tools` (badges), `timeline` (parcours).

### Navigation et SEO — `src/config/site.ts`
Nom du site, URL de production (`url`, utilisée pour les balises Open Graph), description, liens du menu.

---

## 4. Modifier les couleurs

### Couleurs des projets
Dans `projects.ts`, chaque projet a un objet `color` :

| Clé       | Usage                                                                 |
| --------- | --------------------------------------------------------------------- |
| `base`    | Couleur d'arrivée des dégradés animés (accueil, cartes, pages projet) |
| `deep`    | Variante plus foncée : dégradés, encre du projet en thème clair       |
| `accent`  | Variante lumineuse : logos 3D, détails, encre du projet en thème sombre |
| `onColor` | Texte posé sur `base` / `deep` (doit garder un contraste ≥ 4.5:1)     |

> Le jaune de Duo Play a été légèrement assombri (`#8C6A12` → `#836312`) pour que le texte
> clair atteigne le niveau WCAG AA. Vérifiez le contraste si vous changez une couleur
> (par ex. avec https://webaim.org/resources/contrastchecker/).

### Dégradés animés — `src/components/ui/ProjectGradient.tsx`
Les fonds de projet ne sont plus des aplats : `<ProjectGradient color={p.color} />` dessine un
dégradé **du noir vers la couleur du projet**, habité de formes arrondies qui dérivent et se
déforment lentement (100 % CSS, styles `.project-gradient` / `.pg-blob` dans `globals.css`).
Les formes restent dans le cadre de leur projet (`overflow: hidden`) et se figent si le
visiteur préfère réduire les animations. Prop `shade` (`left` / `bottom`) : voile sombre côté
texte pour garder le contraste. Pour les petits éléments (pastilles, rideau de transition),
`projectGradientCss(p.color)` renvoie la version statique du dégradé.
Utilisé dans : section projets de l'accueil (un fond par projet, fondus selon le scroll),
cartes My Work (au survol), hero et navigation précédent / suivant des pages projet,
sélecteur de projets.

**Évolution au scroll** : chaque forme est posée dans une couche `.pg-move` qui se déplace,
tourne et change d'échelle selon la variable CSS `--pg-c` (−1 quand le bloc entre par le
bas de l'écran, 0 au centre, +1 quand il sort par le haut). Elle est calculée par
`src/lib/scrollVars.ts` (un seul écouteur de scroll pour toute la page) ; dans la section
épinglée de l'accueil, c'est `ProjectsScroller` qui la pilote (`scroll="manual"`).
Amplitudes réglables dans `globals.css` (`--mx`, `--my`, `--mr`, `--ms` de `.pg-move-1` à `-4`).

### Formes propres à chaque projet — `src/components/ui/projectShapes.ts`
Avec la prop `pattern={p.logo}`, `ProjectGradient` remplace les formes organiques par une
famille de formes **unique au projet** (SVG dessinés dans `ShapeArt.tsx`, couleurs du projet) :

| Projet    | Formes                                                        | Animation                      |
| --------- | ------------------------------------------------------------- | ------------------------------ |
| Limbo     | Sphères brillantes et bulles                                  | Flottent et respirent          |
| Duo Play  | Rectangles pleins / au trait (lignes de table), barres        | Glissent d'un côté à l'autre   |
| Cyberpunk | Triangles pleins, au trait et néon                            | Rotation + sursauts « glitch » |
| PRP       | Hexagones et alvéoles                                         | Pivotent d'1/6 de tour, pulsent|
| frog      | Orbites au trait : anneaux, pointillés, arcs, pastilles plates | Tournent en continu            |

Les compositions sont générées par une graine (`seed`) : même rendu serveur / client, mais une
composition différente par emplacement (`card`, `hero`, `pager`, `stage`). `count` règle le
nombre de formes. Recettes (types, tailles, rotations, durées) dans `RECIPES`.
Chaque forme bouge aussi au scroll via `--pg-c` (amplitudes propres à chaque forme).

### Fond des pages projet — `src/components/project/ProjectAtmosphere.tsx`
Sur `/work/[slug]`, les formes du projet défilent en fond **pendant toute la lecture** : du
hero jusqu'à la navigation précédent / suivant, **sans le pied de page**. Calque « sticky »
dans un conteneur de la hauteur du projet ; 14 formes défilent à des vitesses différentes
(parallaxe), réapparaissent en boucle et tournent légèrement au scroll. Fond noir / teinte
« deep » en thème sombre, crème légèrement teinté en thème clair (`.project-atmo` dans
`globals.css`, opacité `--pa-alpha`). Figé si le visiteur préfère réduire les animations.

### Page About — `src/components/about/AboutAtmosphere.tsx`
Fond dégradé noir / vert très sombre (version vert pâle en thème clair) et sphères qui
traversent l'écran à des vitesses différentes au fil du scroll. Positions, tailles et
déplacements : tableau `SPHERES` ; couleurs : variables `--atmo-*` et `--sph-*` dans
`globals.css`. Les cartes des compétences sont translucides pour laisser deviner les sphères.

Sur une page projet, ces couleurs sont exposées en variables CSS (`--p-base`, `--p-deep`,
`--p-accent`, `--p-on`, `--p-ink`) et en classes Tailwind (`bg-p-base`, `text-p-ink`…).

### Neutres et thèmes — `src/styles/globals.css`
Les tokens `--bg`, `--fg`, `--fg-muted`, `--line`… sont définis pour `[data-theme="light"]`
et `[data-theme="dark"]`. Seuls ces neutres basculent avec le thème ; les couleurs projet restent identiques.
Les polices sont chargées dans `src/app/layout.tsx` via `next/font` : **Raleway** pour les titres
(`--font-display`, utilitaires `text-display-*`) et **Lato** pour tous les textes, y compris les
libellés en capitales (`text-eyebrow`).

### Parti pris éditorial
Pour un rendu plus sobre : pas de flèches décoratives dans les boutons et les liens, pas de
surtitres au-dessus des titres de section, aucune numérotation de section ou de liste
(« 01 », « 02 / 05 »…) et pas de pastille de statut. Les petits libellés en capitales ne
servent plus qu'aux informations utiles (Role, Duration, Year, Tools, Brief, Concept,
colonnes du pied de page, champs de contact). `SectionTitle` n'accepte donc plus de surtitre.

---

## 5. Remplacer les médias

Aucun média réel n'est fourni : chaque emplacement affiche un **placeholder**
(dégradé dans la couleur du projet + icône + label).

1. Déposez le fichier au chemin indiqué dans les données, par ex. `public/media/limbo/hero.mp4`
   (la liste complète est dans `public/media/README.md`).
2. Dans le fichier de données, passez **`ready: true`** sur ce média :

```ts
heroMedia: { type: "video", src: limbo("hero.mp4"), alt: "…", ratio: "16/9", ready: true },
```

- Les **vidéos** sont muettes, en boucle, en `playsInline`, chargées et lues seulement
  quand elles sont visibles. Vous pouvez ajouter un `poster`.
- **Vidéo de fond du hero d'accueil** : `profile.heroBackground` dans `src/data/profile.ts`
  (fichier attendu : `public/media/home/hero-background.mp4`, aperçu
  `hero-background.jpg`). Elle est affichée floutée (`.hero-backdrop-media`, `blur(7px)`)
  sous un voile dans la couleur du thème (`.hero-backdrop-scrim`) pour garder le texte
  lisible. Tant que `ready` vaut `false`, un fond animé flou et un petit libellé
  « Background video · coming soon » tiennent sa place. Préférez une vidéo calme, courte
  (10–20 s), sans texte, compressée (≈ 2–4 Mo, 1080p suffit vu le flou).
- Les **images** passent par `next/image` (optimisation et lazy-loading automatiques).
- Le **CV** : déposez `public/media/cv-soheil-sharshar.pdf` puis `cv.ready: true` dans `profile.ts`.
- `alt` est obligatoire : décrivez le média pour les lecteurs d'écran.

---

## 6. Thème clair / sombre

Réglages dans **`src/config/theme.ts`** :

```ts
lightStartHour: 7,   // clair à partir de 7h…
darkStartHour: 19,   // …et sombre à partir de 19h
storageKey: "ss-theme",
```

- Par défaut (mode **Auto**), le thème suit l'heure locale du visiteur et se met à jour
  toutes les minutes.
- Le toggle du header (Auto / Clair / Sombre) mémorise le choix dans `localStorage`.
  Ce choix prime sur l'heure ; « Auto » revient au mode horaire.
- Un script inline dans `<head>` (`src/lib/theme.ts`) applique le thème avant le premier
  rendu : aucun flash au chargement.

---

## 7. Brancher le formulaire de contact

Le formulaire (`src/components/contact/ContactForm.tsx`) est validé par zod
(`src/lib/contact.ts`, messages en anglais) et protégé par un champ honeypot.
L'envoi passe par une seule fonction, **`submitContact()`** dans `src/lib/contact.ts`,
qui simule pour l'instant un envoi réussi (marquée `TODO`). Remplacez son contenu :

### Option A — Formspree (sans serveur)
1. Créez un formulaire sur formspree.io et récupérez son identifiant.
2. Dans `submitContact()` :

```ts
const res = await fetch("https://formspree.io/f/VOTRE_ID", {
  method: "POST",
  headers: { "Content-Type": "application/json", Accept: "application/json" },
  body: JSON.stringify(data),
});
if (!res.ok) throw new Error("Envoi impossible");
return { ok: true };
```

### Option B — Resend via une route API Next.js
1. `npm install resend`, puis ajoutez `RESEND_API_KEY=…` dans `.env.local` (jamais commité).
2. Créez `src/app/api/contact/route.ts` :

```ts
import { Resend } from "resend";
import { contactSchema } from "@/lib/contact";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  const parsed = contactSchema.safeParse(await req.json());
  if (!parsed.success) return Response.json({ error: "Invalide" }, { status: 400 });
  if (parsed.data.website) return Response.json({ ok: true }); // honeypot
  await resend.emails.send({
    from: "Portfolio <contact@votre-domaine.fr>",
    to: "sharsharsoheil09@gmail.com",
    replyTo: parsed.data.email,
    subject: `[Portfolio] ${parsed.data.subject} — ${parsed.data.name}`,
    text: parsed.data.message,
  });
  return Response.json({ ok: true });
}
```

3. Dans `submitContact()` :

```ts
const res = await fetch("/api/contact", { method: "POST", body: JSON.stringify(data) });
if (!res.ok) throw new Error("Envoi impossible");
return { ok: true };
```

En cas d'erreur, le formulaire affiche un message invitant à écrire par e-mail.

---

## 8. Architecture

```
src/
  app/                    layout (header, thème, Lenis, transitions), template, pages
  components/
    layout/               Header, Footer, ThemeToggle, ThemeProvider, PageTransition (TLink),
                          SmoothScroll (Lenis ↔ ScrollTrigger), Cursor, Providers
    three/                SceneCanvas, HomeScene (canvas unique de l'accueil), WorkScene (Views),
                          Logo3D, LogoLimbo, LogoDuoPlay, LogoCyberpunk, LogoPRP, LogoFrog,
                          LogoRig (présence/parallaxe), LogoFallback (SVG)
    intro/                IntroLoader, IntroScene, CardSwarm, IntroTextBox, IntroProgressBar,
                          useIntroTimeline, logoShape (écran d'introduction, § 9)
    cards/                PlayingCard3D (carte recto-verso réutilisable), textures, géométrie
    home/                 Hero, ProjectsScroller (section épinglée), ProjectPanel, ContactBlock
    work/                 WorkGrid
    project/              ProjectHero, ProjectContext, ProjectWork, ProjectConclusion,
                          ProjectPager, ProjectSwitcher (overlay)
    about/ · contact/     sections des pages À propos et Contact
    ui/                   MediaPlaceholder, Media, Button, Tag, SectionTitle, Reveal
  config/                 site.ts, theme.ts, three.ts, intro.ts
  data/                   projects.ts, profile.ts, cards.ts, intro.ts  ← le contenu
  hooks/ · lib/           utilitaires (media queries, focus trap, gsap, couleurs…)
  styles/globals.css      tokens, thèmes, typographie fluide, grain
```

### Logos 3D
- Les logos (un par projet) sont **procéduraux** : aucun modèle ni fichier externe.
  Le logo 3D aux initiales « SS » a été retiré du site ; seul le petit monogramme plat
  de l'en-tête et du pied de page (`LogoMark.tsx`) reste.
- **Accueil** : un seul `<Canvas>` fixe. Chaque logo s'ancre sur un emplacement DOM
  (`data-anchor`) et sa présence / progression est pilotée par le scroll (`homeStore`).
- **My Work** : un seul canvas, une `<View>` drei par carte.
- `dpr` limité à `[1, 1.5]` (`[1, 1.25]` sur mobile), géométrie allégée sur mobile,
  canvases chargés à la demande (`dynamic(..., { ssr: false })`) une fois la page au repos.
- **Fallback SVG statique** si WebGL est indisponible, si `prefers-reduced-motion` est actif,
  ou si WebGL est rendu en logiciel (machine sans GPU). Pour autoriser la 3D même en rendu
  logiciel : `allowSoftwareRenderer: true` dans `src/config/three.ts`.

### Accessibilité & mouvement
- `prefers-reduced-motion` : pas de smooth scroll, pas de pin (panneaux empilés),
  logos statiques, transitions réduites à des fondus.
- Navigation clavier complète, focus visible, lien d'évitement « Aller au contenu »,
  focus trap + Échap dans le menu mobile et le sélecteur de projet, zones tactiles ≥ 44 px.

---

## 9. Intro (écran de chargement)

À la première visite de la session, un écran d'introduction de **15 s maximum** s'affiche
avant le site : trois boîtes de texte, une barre de chargement, et les 19 cartes du jeu qui
gravitent (floutées) autour d'une sphère blanche, puis s'alignent pour dessiner le logo **SS**,
avant une plongée dans le logo vers la page d'accueil.

| Temps     | Textes          | Fond 3D                                                        |
| --------- | --------------- | -------------------------------------------------------------- |
| 0 s       | Boîte 1         | Cartes petites et floues en orbite, petite sphère blanche      |
| 5 s       | Boîte 2         | La sphère grossit, les orbites se resserrent et accélèrent     |
| 10 s      | Boîte 3         | Les cartes rejoignent le tracé du SS, face visible, le flou s'efface |
| 10 → 13,7 s | —             | Le logo ondule en profondeur et suit la souris                 |
| 13,7 → 15 s | —             | Sortie : plongée dans le logo, l'accueil apparaît dessous      |

- **Passer** : bouton « Passer l'intro » (clavier) ou touche **Échap**.
- **Une fois par session** (`sessionStorage`). Pour la revoir : ajoutez **`?intro=1`** à l'URL,
  ou mettez `ALWAYS_SHOW_INTRO: true` dans `src/config/intro.ts` pendant le développement.
- À la fin, on arrive sur l'accueil (`/`), en haut — même si l'on était entré par une autre page.
  Pour garder la page d'entrée : `REDIRECT_TO_HOME: false`.
- `prefers-reduced-motion` : version calme de 5 s (logo déjà formé, fondus seulement).
  Sans WebGL : textes, barre et une grille de dos de cartes en CSS.

### Modifier les textes — `src/data/intro.ts`
Chaque boîte a un `title` et des `lines` (une phrase courte par ligne ; les lignes
apparaissent l'une après l'autre). Sur mobile, seule la première ligne est affichée.
Les libellés (« Passer l'intro », « Chargement »…) sont dans `introLabels`.

### Modifier les durées et les réglages — `src/config/intro.ts`
- `TOTAL` (15), `TEXT_INTERVAL` (5), `ALIGN_AT` (10), `EXIT_DURATION` (sortie, prise sur
  la fin de `TOTAL` : la durée totale n'est jamais dépassée), `REDUCED` (version réduite).
- `SPHERE` (taille, croissance), `ORBIT` (rayons, vitesses, graine du hasard `SEED`,
  resserrement `TIGHTEN`, accélération `ACCELERATE`), `LOGO` (taille des cartes, cascade,
  vague de profondeur, inclinaison souris), `BLUR_ORBIT` et `BLUR_ON_LOGO` (garder le logo
  légèrement flou : par ex. `BLUR_ON_LOGO: 1.5`).

Toute l'animation suit **une seule horloge** (timeline GSAP, `useIntroTimeline`) : les boîtes,
la barre, le flou, la sphère et les cartes lisent tous `introClock.t`.

### Modifier la forme du logo — `introConfig.SHAPE`
Le logo est dessiné par les cartes posées **le long du tracé central** de chaque « S » :
- `S1` et `S2` sont des chemins SVG (attribut `d`) dans le repère `VIEWBOX` ;
- pour utiliser votre logo : ouvrez-le dans Figma/Illustrator, tracez le **trait central**
  de chaque lettre (un seul chemin ouvert par lettre), exportez en SVG et copiez les `d` ;
- `LOGO.CARDS_PER_LETTER` : répartition des cartes (par défaut `[10, 9]`) ;
- `LOGO.CARD_SIZE` : taille des cartes par rapport à la hauteur d'une lettre ;
- `LOGO.LETTER_SPACING.narrow` : rapprochement des deux S sur écran étroit.

Les cartes sont réparties à intervalles égaux sur chaque tracé et tournées selon sa tangente.

### Les cartes — `public/cards/` et `src/data/cards.ts`
1. Déposez les images dans **`public/cards/source/`** : les faces + le dos nommé
   **`background`** (PNG, JPG ou WebP). Le nom du fichier donne l'identifiant
   (`ux-design.png` → `ux-design`).
2. Lancez :

   ```bash
   npm run cards
   ```

   Le script (`scripts/optimize-cards.mjs`, avec `sharp`) rogne la marge transparente,
   normalise au format 5:7 et génère `public/cards/<id>.webp` (~1024 px de haut) et
   `public/cards/<id>-512.webp`, puis le manifeste `src/data/cards.generated.ts`.
   Il signale un nombre de cartes inattendu, un format ou un ratio différent.
   **Les images ne sont jamais agrandies** : les cartes actuelles font ~460 px de haut,
   donc les deux versions sont pour l'instant à cette taille. Déposez des originaux
   ≥ 1024 px de haut puis relancez pour obtenir la vraie version HD.
3. Dans **`src/data/cards.ts`** : l'ordre du paquet (= ordre le long du tracé du SS),
   le nom lisible et la catégorie (`competence` | `interet`) de chaque carte.

### Réutiliser une carte en 3D — `PlayingCard3D`
```tsx
import { PlayingCard3D } from "@/components/cards/PlayingCard3D";
import { getCard } from "@/data/cards";

<PlayingCard3D card={getCard("figma")!} quality="hd" height={2} flipped={false} />
```
Recto-verso (face / dos « Background »), coins arrondis, textures partagées et libérées
automatiquement quand plus aucune carte ne les utilise.

---

## 10. Déploiement

Le site est entièrement statique : il se déploie tel quel sur Vercel, Netlify ou tout
hébergeur Node (`npm run build && npm start`). Pensez à mettre à jour `siteConfig.url`
dans `src/config/site.ts` avec le domaine final.
