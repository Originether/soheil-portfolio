# Modifier le portfolio depuis Figma

Le contenu du portfolio (textes, images, vidéos) peut être piloté depuis un fichier Figma.
On modifie un calque dans Figma, et le site se met à jour tout seul : le contenu est relu
toutes les 30 minutes, puis le site est republié.

```
Figma ──(API Figma)──> npm run figma:sync ──> src/data/figma.generated.json + public/media/figma/
                                                 │
GitHub Actions (toutes les 30 min ou à la demande) ─> commit ─> l'hébergeur redéploie le site
```

Le principe : **chaque calque dont le nom commence par `#` correspond à un contenu du site.**
Par exemple, le calque texte `#projects.limbo.title` contient le titre du projet Limbo.
La mise en page, les couleurs, les animations et la typographie restent celles du site :
Figma ne fournit que le contenu.

La liste complète des noms de calques, avec leur valeur actuelle, est dans
[FIGMA-KEYS.md](FIGMA-KEYS.md).

---

## 1. Mise en place (une seule fois)

### a. Créer la page de contenu dans Figma (plugin fourni)
Le plugin crée en un clic une page **« Portfolio — Content »** : un cadre par section
(profil, intro, About, un par projet) avec tous les calques déjà nommés et remplis.

1. Ouvrez votre fichier Figma dans l'**application Figma pour ordinateur** : l'import d'un
   plugin local n'est pas possible dans le navigateur.
2. Menu **Plugins › Development › Import plugin from manifest…** puis choisissez
   `figma-plugin/manifest.json` dans le dossier du projet.
3. Lancez **Plugins › Development › Soheil Portfolio — Content**.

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

Les images sont converties automatiquement en WebP (2 400 px de large au maximum).
Vous pouvez donc exporter en pleine qualité depuis Figma.

### Vidéos : pourquoi un lien ?
L'API de Figma ne permet pas de télécharger les vidéos placées dans un fichier. Il faut
donc soit héberger le fichier `.mp4` ailleurs (Cloudinary, Bunny, un lien direct Vimeo Pro)
et coller son lien, soit écrire son nom et placer le fichier dans `public/media/videos/`. Les liens de page YouTube ou
Google Drive ne fonctionnent pas : il faut le lien du fichier vidéo lui-même.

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
- La mise en page, les couleurs des projets, les formes animées, les logos 3D et les animations.
- L'ajout d'un **nouveau projet** : il se déclare dans `src/data/projects.ts` (slug, couleurs,
  logo). Lancez ensuite `npm run figma:template` pour obtenir ses calques.
- Les cartes à jouer de l'intro (images dans `public/cards/source/`, puis `npm run cards`).

Fichiers concernés : `src/data/figma.ts` (application des contenus), `scripts/figma-sync.mjs`,
`scripts/figma-template.mjs` et `figma-plugin/`.
