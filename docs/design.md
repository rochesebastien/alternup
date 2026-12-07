# Design — système visuel

Référence du système visuel d'Alternup : un **hybride** de trois sources, aux **couleurs
Alternup** (jaune de marque `#F1DE02`, neutres, thèmes clair et sombre). Les valeurs font
foi dans `assets/css/main.css` (jetons et classes) et `app.config.ts` (thème Nuxt UI).

| Source | Ce qu'on en garde |
| --- | --- |
| Portfolio de l'auteur | Grille de traits 1 px et croix, nav en cellules à arc de pixels, polices, libellés pixel, mot encadré |
| herdr.dev | Boutons en pilule plats, formes rondes, cartes à rayon doux, titres en deux tons, beaucoup d'air |
| Alternup | Couleurs, thème sombre, densité d'une application de gestion |

## Principes

- **Grille à angle droit.** Un bloc de page = `.gsec` (trait haut 1 px, 16 px de marge
  latérale) contenant une `.gcol` (colonne centrée, traits latéraux, croix jaunes aux coins
  hauts). `--gcol-max` vaut 80rem sur les pages vitrines, `--container-7xl` dans
  l'application. `.gcol--plain` retire les croix, `.px-cross-b` les pose en bas (nav),
  `.px-gap` fait une bande vide, `.px-cells` un fond quadrillé de 106 px.
- **Formes douces dans la grille.** `--ui-radius: 0.3125rem` : cartes et panneaux à 10 px
  (`rounded-lg`), champs et badges à 7,5 px (`rounded-md`). Boutons en pilule
  (`rounded-full`), plats, sans relief. Avatars, pastilles, compteurs, points et barres de
  progression sont ronds. **Ne jamais rendre carré un élément rond** : c'est la grille qui
  porte l'angle droit, pas les objets posés dessus.
- **Pas de traits superflus.** Les liens de la nav sont des cellules séparées par des
  traits ; les boutons-icônes de droite (nouveautés, thème, notifications, compte) sont de
  simples boutons ronds, sans trait entre eux.
- **Un seul jaune, jamais en texte.** Sur fond clair il est illisible : il sert en aplat
  (texte `--px-ink` dessus) ou en trait. Pour mettre un mot en avant : `.px-mark` (aplat
  jaune, police Notch, quatre croix d'angle). Pour un titre en deux temps : la seconde
  partie en `.h-mute` (gris), comme sur herdr.dev.
- **Le pixel comme motif.** Petits libellés en police pixel, arc de pixels au survol de
  la nav, apparitions par paliers (`steps()`), icônes `public/icons/px-*.svg` (`.px-ic`).
- **Plat.** Un trait plutôt qu'une ombre ; pas de dégradé radial ni de flou. Seul le dock
  apprenant, qui flotte réellement, garde `.dock-elevation`.

## Typographie

Polices auto-hébergées en woff2 dans `public/fonts/` (aucun CDN).

| Police | Jeton / classe | Rôle |
| --- | --- | --- |
| Stack Sans Text | `font-sans` | Texte courant |
| Stack Sans Headline | `font-display`, `h1`–`h3` par défaut | Titres, poids 500, interlettrage serré |
| Stack Sans Notch | `font-notch` | Mots encadrés (`.px-mark`), survols du menu mobile |
| Geist Pixel Circle | `font-pixel`, `px-label` | Libellés 12 px capitales, badges, en-têtes de tableau |
| Geist Mono | `font-mono` | Code, valeurs techniques |

Les Stack Sans n'ont pas de glyphes flèche (`→`, `↗`) : utiliser une icône.

## Composants

- **Nav** (`AppShell`, `AppNavLink`, `NavPixelFill`) : cellules de 64 px séparées par des
  traits ; arc de pixels jaunes au survol (`shared/utils/nav-cells.ts`, tirage à graine
  fixe, donc identique au rendu serveur et client) ; page courante remplie de jaune.
  Outils de droite : boutons ronds sans trait. Menu mobile déroulé par paliers, liens `.mnu-link`.
- **Pied de page** : une ligne en `px-label` dans la grille.
- **En-tête de page** (`PageHeader`) : H1 Headline 500 souligné d'un trait.
- **Badges** (`UBadge`) et **en-têtes de tableau** (`UTable`) : police pixel, capitales.
- **Puces** `.px-chip` à coins doux (`--on` pour la variante pleine), point clignotant `.px-dot`,
  ligne à survol `.px-row`, croix d'angle sur un encart `.px-corners`.

## Mouvement

Transitions courtes (0,15 s) ou par paliers. Toute animation respecte
`prefers-reduced-motion` (règle globale dans `main.css`, garde à prévoir côté GSAP).

## Gabarit des contrôles

Calé sur shadcn/ui, réglé une fois dans `app.config.ts` (aucune classe de padding à
poser page par page) : champs (`UInput`, `USelect`, `USelectMenu`, `UInputMenu`,
`UTextarea`, `UInputNumber`) et boutons font **38 px en `md`** (taille par défaut),
34 / 42 / 46 px en `sm` / `lg` / `xl`, texte à 12 px du bord pour les champs. Un bouton
posé à côté d'un champ de même taille a donc la même hauteur.
