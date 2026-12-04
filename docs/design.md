# Design — système « pixel »

Référence du système visuel d'Alternup. Il reprend celui du portfolio de l'auteur
(grille fine, pixel comme motif, un seul accent) en gardant les **couleurs Alternup** :
jaune de marque `#F1DE02`, neutres, thèmes clair et sombre. Les valeurs font foi dans
`assets/css/main.css` (jetons et classes) et `app.config.ts` (thème Nuxt UI).

## Principes

- **Grille fine.** Un bloc de page = `.gsec` (trait haut 1 px, 16 px de marge latérale)
  contenant une `.gcol` (colonne centrée, traits latéraux, croix jaunes aux coins hauts).
  `--gcol-max` vaut 80rem sur les pages vitrines, `--container-7xl` dans l'application.
  `.gcol--plain` retire les croix, `.px-cross-b` les pose en bas (nav), `.px-gap` fait une
  bande vide, `.px-cells` un fond quadrillé de 106 px.
- **Angles droits.** `--ui-radius: 0` : toutes les classes `rounded-sm…3xl` et tous les
  composants Nuxt UI sont carrés. Seuls les boutons ont un rayon (8 px, 10 px en `lg`/`xl`)
  et un relief interne (`.btn-relief`). `rounded-full` ne s'emploie plus, sauf l'indicateur
  radio de `QuestionnaireChoice` (il distingue radio et case à cocher).
- **Un seul jaune, jamais en texte.** Sur fond clair il est illisible : il sert en aplat
  (texte `--px-ink` dessus) ou en trait. Là où le portfolio met un mot en orange, on
  l'encadre : `.px-mark` (aplat jaune, police Notch, quatre croix d'angle).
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
  Outils de droite dans `.nav-tools`. Menu mobile déroulé par paliers, liens `.mnu-link`.
- **Pied de page** : une ligne en `px-label` dans la grille.
- **En-tête de page** (`PageHeader`) : H1 Headline 500 souligné d'un trait.
- **Badges** (`UBadge`) et **en-têtes de tableau** (`UTable`) : police pixel, capitales.
- **Puces** `.px-chip` (`--on` pour la variante pleine), point clignotant `.px-dot`,
  ligne à survol `.px-row`, croix d'angle sur un encart `.px-corners`.

## Mouvement

Transitions courtes (0,15 s) ou par paliers. Toute animation respecte
`prefers-reduced-motion` (règle globale dans `main.css`, garde à prévoir côté GSAP).
