# Médias

Déposez ici les vrais médias. Les chemins attendus sont déclarés dans
`src/data/projects.ts` (projets) et `src/data/profile.ts` (accueil, À propos, CV).

```
public/media/
  home/        hero-background.mp4 (+ hero-background.jpg), showreel-01.mp4, showreel-02.mp4
  about/       portrait.jpg, ux-research.jpg, …
  limbo/       hero.mp4, journey.png, prototype.mp4, …, render-01.png
  duo-play/    …
  cyberpunk/   …
  prp/         …
  frog/        …
  cv-soheil-sharshar.pdf
```

Après avoir déposé un fichier, passez `ready: true` sur le média correspondant
dans le fichier de données : le placeholder est alors remplacé par le vrai média.
