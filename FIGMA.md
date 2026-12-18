# Modifier le portfolio depuis Figma

Le contenu du portfolio (textes, images, vidéos), la **typographie** (tailles, interlignages,
approches, graisses) et les **espacements** peuvent être pilotés depuis un fichier Figma.
On modifie un calque dans Figma, et le site se met à jour tout seul : le contenu est relu
toutes les 30 minutes, puis le site est republié.

```
Figma ──(API Figma)──> npm run figma:sync ──> src/data/figma.generated.json + public/media/figma/
                                                 │
GitHub Actions (toutes les 30 min ou à la demande) ─> commit ─> l'hébergeur redéploie le site
```

Le principe : **chaque calque dont le nom commence par `#` correspond à un contenu du site.**
Par exemple, le calque texte `#projects.limbo.title` contient le titre du projet Limbo.
La mise en page, les couleurs, les polices et les animations restent celles du site.

La liste complète des noms de calques, avec leur valeur actuelle, est dans
[FIGMA-KEYS.md](FIGMA-KEYS.md).

---

## 1. Mise en place (une seule fois)

### a. Créer les pages dans Figma (plugin fourni)
Le plugin crée en un clic deux pages :
- **« Portfolio — Content »** : un cadre par section (profil, intro, About, un par projet)
  avec tous les calques déjà nommés et remplis, et un cadre « Extra images » par projet ;
- **« Portfolio — Styles »** : un exemple de chaque style de texte et un rectangle vert par
  espacement.

Si les pages existent déjà, le plugin **les complète** : il ajoute seulement les calques qui
manquent, sans toucher à ceux qui existent (vos textes et images sont conservés). On peut
donc le relancer sans risque, par exemple après une mise à jour du plugin.

1. Ouvrez votre fichier Figma dans l'**application Figma pour ordinateur** : l'import d'un
   plugin local n'est pas possible dans le navigateur.
2. Menu **Plugins › Development › Import plugin from manifest…** puis choisissez
   `figma-plugin/manifest.json` dans le dossier du projet.
3. Lancez **Plugins › Development › Soheil Portfolio — Content**.

**Mettre à jour le plugin :** remplacez le dossier `figma-plugin/` que vous aviez importé par
la nouvelle version (même emplacement), puis relancez le plugin. Si vous l'aviez importé
ailleurs, refaites simplement l'étape 2.

Les petits textes gris (« Label ») et les titres de section ne sont pas synchronisés :
seuls les calques `#…` comptent. Vous pouvez déplacer, regrouper ou restyler les calques
librement, et même les répartir sur plusieurs pages ou dans vos maquettes. Seul le **nom**
compte.

### b. Créer un jeton Figma
Dans Figma : **Settings › Security › Personal access tokens › Generate new token**,
avec la permission **File content : Read-only**. Copiez le jeton : il ne s'affiche
qu'une fois.

### c. Brancher la synchronisation automatique (GitHub)
Il faut un dépôt GitHub et un hébergeur relié à ce dépôt (Vercel ou Netlify, gratuits),
qui republie le site à chaque commit.

Dans le dépôt GitHub, **Settings › Secrets and variables › Actions** :
- onglet *Secrets* : `FIGMA_TOKEN` = le jeton Figma ;
- onglet *Variables* : `FIGMA_FILE` = le lien du fichier Figma (copié depuis la barre d'adresse).

Le workflow `.github/workflows/figma-sync.yml` fait le reste :
- il vérifie toutes les 30 minutes, de 7 h à 23 h, si le fichier a changé ;
- si oui, il met à jour le contenu ;
- il vérifie que le site se construit ;
- puis il commite, et l'hébergeur republie le site.

Pour une mise à jour immédiate : onglet **Actions › Figma → portfolio › Run workflow**.

---

## 2. Au quotidien

| Je veux… | Dans Figma |
| --- | --- |
| Changer un texte | Modifiez le texte du calque `#…`. |
| Changer une image | Glissez votre image sur le rectangle `#…` (ou mettez-la en remplissage du calque). Un rectangle encore gris est ignoré : le site garde son emplacement réservé. |
| Mettre une vidéo | Dans le calque texte `#…`, écrivez soit le **lien direct** de la vidéo (`https://…/ma-video.mp4`), soit simplement le **nom du fichier** (`ma-video.mp4`) et déposez ce fichier dans `public/media/videos/`. Tant que le fichier n'y est pas, le site garde l'emplacement réservé. Une image du même nom en `.jpg` à côté de la vidéo sert d'aperçu pendant le chargement. |
| Modifier une liste (outils, adresse, lignes d'intro) | Une entrée par ligne dans le même calque. |
| Ajouter un élément (objectif, enseignement, rendu, bloc de travaux…) | Dupliquez un calque et augmentez le numéro : après `#projects.limbo.objectives.3`, créez `#projects.limbo.objectives.4`. |
| Ajouter un bloc dans « My work » | Créez `#projects.limbo.workBlocks.N.type` (texte : `text`, `image`, `video`, `text-image` ou `gallery`), puis ses champs : `.title`, `.text`, `.media`… |
| Revenir à la valeur d'origine | Masquez le calque (œil) ou supprimez-le : le site reprend la valeur du code. |
| Changer le texte alternatif d'une image | Calque texte `#….alt` (accessibilité). |

| Ajouter des images à un projet | Glissez autant d'images que vous voulez dans le cadre `#projects.<projet>.extraImages` (« Extra images », en pointillés). Elles s'affichent en galerie à la fin de « My work », dans l'ordre du cadre. Le nom du calque sert de texte alternatif. Pour une vidéo, ajoutez un calque texte avec son nom de fichier ou son lien. |
| Changer la taille d'un texte | Page Styles : sélectionnez l'exemple (`#style.type.…`) et changez sa taille, son interlignage, son approche ou sa graisse dans le panneau de droite. |
| Changer un espacement | Page Styles : changez la hauteur du rectangle vert (`#style.space.…`). |

Les images sont converties automatiquement en WebP (2 400 px de large au maximum).
Vous pouvez donc exporter en pleine qualité depuis Figma.

### Vidéos : pourquoi un lien ?
L'API de Figma ne permet pas de télécharger les vidéos placées dans un fichier. Il faut
donc soit héberger le fichier `.mp4` ailleurs (Cloudinary, Bunny, un lien direct Vimeo Pro)
et coller son lien, soit écrire son nom et placer le fichier dans `public/media/videos/`. Les liens de page YouTube ou
Google Drive ne fonctionnent pas : il faut le lien du fichier vidéo lui-même.

### Typographie et espacements (page « Portfolio — Styles »)
Chaque **style de texte** du site a un exemple sur la page Styles :

| Calque | Utilisé pour | Taille d'origine |
| --- | --- | --- |
| `#style.type.display-xl` | grands titres (accueil, projets) | 114 px |
| `#style.type.display-lg` | grands titres de section | 81 px |
| `#style.type.display-md` | titres de section | 52 px |
| `#style.type.display-sm` | petits titres (blocs, cartes) | 32 px |
| `#style.type.lead` | introductions, paragraphes mis en avant | 24 px |
| `#style.type.body` | texte courant | 17 px |
| `#style.type.small` | légendes, tags, détails | 14 px |
| `#style.type.label` | petites capitales (libellés, menus) | 12 px |

On peut changer la **taille**, l'**interlignage**, l'**approche** (letter spacing) et la
**graisse**. Les tailles sont celles d'un écran de 1440 px : sur mobile, le site garde les
mêmes proportions. Un interlignage « Auto » conserve celui d'origine. La police et le texte
de l'exemple ne sont pas repris (les polices restent Raleway pour les titres et Lato pour
les textes ; Lato n'existe qu'en graisses 300, 400, 700 et 900).

Chaque **espacement** a un rectangle vert, dont la hauteur donne l'écart en px (écran de 1440 px) :

| Calque | Règle | Valeur d'origine |
| --- | --- | --- |
| `#style.space.section` | l'espace en haut et en bas de chaque section | 144 px |
| `#style.space.block` | l'écart entre les grands blocs (titre → contenu, blocs de « My work ») | 96 px |
| `#style.space.text` | l'écart entre les textes (titre → paragraphe, paragraphes) | 16 px |
| `#style.space.grid` | l'écart entre les éléments d'une grille (cartes, images, colonnes) | 24 px |
| `#style.space.page` | les marges à gauche et à droite des pages | 53 px |

Chaque réglage s'applique **partout** sur le site, avec les proportions d'origine : par
exemple, passer `section` de 144 à 72 px divise par deux tous les espaces entre sections,
y compris les plus petits. Supprimer un exemple ou un rectangle rétablit la valeur d'origine.

---

## 3. Commandes (en local)

```bash
FIGMA_TOKEN=… FIGMA_FILE="https://www.figma.com/design/…" npm run figma:sync
```
Récupère le contenu de Figma. `-- --dry` affiche les changements sans rien écrire ;
`-- --if-changed` ne fait rien si le fichier n'a pas bougé.

```bash
npm run figma:template
```
À relancer après un changement de **structure** des données (nouveau champ, nouveau projet).
Il régénère `FIGMA-KEYS.md`, la liste des noms valides (`scripts/figma-schema.json`) et le
plugin Figma.

La synchro signale les noms de calques inconnus (fautes de frappe), les vidéos Figma et les
calques du mauvais type.

---

## 4. Ce qui reste dans le code
- La mise en page, les polices, les couleurs des projets, les formes animées, les logos 3D et
  les animations.
- L'ajout d'un **nouveau projet** : il se déclare dans `src/data/projects.ts` (slug, couleurs,
  logo). Lancez ensuite `npm run figma:template` pour obtenir ses calques.
- Les cartes à jouer de l'intro (images dans `public/cards/source/`, puis `npm run cards`).

Fichiers concernés : `src/data/figma.ts` (application des contenus), `src/data/style.ts`
(typographie et espacements), `scripts/figma-sync.mjs`, `scripts/figma-template.mjs`,
`scripts/figma-plugin.src.js` (source du plugin) et `figma-plugin/`.
