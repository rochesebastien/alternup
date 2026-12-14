# Design — système visuel

Référence du système visuel d'Alternup : un **hybride** de trois sources, aux **couleurs
Alternup** (jaune de marque `#F1DE02`, neutres, thèmes clair et sombre). Les valeurs font
foi dans `assets/css/main.css` (jetons et classes) et dans les sources des composants,
`components/ui/` (shadcn-vue, voir « Composants d'interface » plus bas).

| Source | Ce qu'on en garde |
| --- | --- |
| Portfolio de l'auteur | Grille de traits 1 px et croix, nav en cellules à arc de pixels, polices, libellés pixel, mot encadré |
| herdr.dev | Formes rondes, cartes à rayon doux, titres en deux tons, beaucoup d'air |
| Alternup | Couleurs, thème sombre, densité d'une application de gestion |

## Principes

- **Grille à angle droit.** Un bloc de page = `.gsec` (trait haut 1 px, 16 px de marge
  latérale) contenant une `.gcol` (colonne centrée, traits latéraux, croix jaunes aux coins
  hauts). `--gcol-max` vaut 80rem sur les pages vitrines, `--container-7xl` dans
  l'application. `.gcol--plain` retire les croix, `.px-cross-b` les pose en bas (nav),
  `.px-gap` fait une bande vide, `.px-cells` un fond quadrillé de 106 px.
- **Formes douces dans la grille.** `--ui-radius: 0.3125rem` : cartes et panneaux à 10 px
  (`rounded-lg`), champs et boutons à 7,5 px (`rounded-md`) : boutons
  rectangulaires à petit rayon, plats, sans relief (décision du 2026-12-12, sur le modèle
  de l'en-tête Firecrawl). Avatars, pastilles, compteurs, points et barres de
  progression sont ronds. **Ne jamais rendre carré un élément rond** : c'est la grille qui
  porte l'angle droit, pas les objets posés dessus.
- **Pas de traits superflus.** Les liens de la nav sont des cellules séparées par des
  traits ; les outils de l'en-tête (nouveautés, notifications, thème) sont des boutons
  `secondary` (aplat gris, sans trait), sans trait entre eux.
- **Un seul jaune, jamais en texte.** Sur fond clair il est illisible : il sert en aplat
  (texte `--px-ink` dessus) ou en trait. Pour mettre un mot en avant : `.px-mark` (aplat
  jaune, police Notch, quatre croix d'angle). Pour un titre en deux temps : la seconde
  partie en `.h-mute` (gris), comme sur herdr.dev.
- **Le pixel comme motif.** Petits libellés en police pixel, arc de pixels au survol de
  la nav, apparitions par paliers (`steps()`), icônes `public/icons/px-*.svg` (`.px-ic`).
- **Plat.** Un trait plutôt qu'une ombre ; pas de dégradé radial ni de flou. Seule la
  pastille du sélecteur d'apprenant, qui flotte réellement, garde `.dock-elevation`.

## Typographie

Polices auto-hébergées en woff2 dans `public/fonts/` (aucun CDN).

| Police | Jeton / classe | Rôle |
| --- | --- | --- |
| Stack Sans Text | `font-sans` | Texte courant |
| Stack Sans Headline | `font-display`, `h1`–`h3` par défaut | Titres, poids 500, interlettrage serré |
| Stack Sans Notch | `font-notch` | Mots encadrés (`.px-mark`), survols du menu mobile |
| Geist Pixel Circle | `font-pixel`, `px-label` | Libellés 12 px capitales, en-têtes de tableau |
| Geist Mono | `font-mono` | Code, valeurs techniques |

Les Stack Sans n'ont pas de glyphes flèche (`→`, `↗`) : utiliser une icône.

## Composants

- **Barre latérale** (espaces connectés : `AppSidebarShell`, `AppSidebar`, composant
  `sidebar` de shadcn-vue), disposée comme celle de Firecrawl : logo et bouton de repli
  en tête (64 px, trait bas), modules de l'espace puis groupe « Suivi » titré en
  `px-label` ; liens à coins doux (`rounded-lg`), page courante en teinte jaune légère
  (texte noir, jamais de jaune en texte). Pied : carte « Onboarding à terminer » tant que
  le questionnaire est reporté, puis le compte (avatar rond, nom, e-mail). Repliable en
  icônes (Ctrl/⌘ + B, cookie `sidebar_state` lu au rendu serveur) ; tiroir sous `md`.
  Liens : `useSpaceNav()` ; menu du compte : `useAccountMenu()`.
- **En-tête des espaces connectés** : bandeau de 64 px qui prolonge le trait de la barre
  latérale. Titre de la page à gauche (`PageHeader`), à droite « Nouveautés » (bouton
  outline), cloche et thème (boutons ronds sans trait).
- **Sélecteur d'apprenant** (tuteur, `LearnerDock`) : pastille ronde flottante en bas à
  droite, aplat jaune et avatar, inversée une fois ouverte ; panneau avec recherche. Seule
  surface à relief (`.dock-elevation`). Sous `md`, le choix est dans le tiroir.
- **Barre du haut** (pages publiques : `AppShell`, `AppNavLink`, `NavPixelFill`) : cellules
  de 64 px séparées par des traits ; arc de pixels jaunes au survol
  (`shared/utils/nav-cells.ts`, tirage à graine fixe, donc identique au rendu serveur et
  client). Outils de droite : boutons ronds sans trait. Menu mobile déroulé par paliers,
  liens `.mnu-link`.
- **Pied de page** : une ligne en `px-label` dans la grille, sur les pages publiques
  seulement ; les espaces connectés n'en ont pas.
- **En-tête de page** (`PageHeader`) : dans les espaces connectés, le H1 se pose dans le
  bandeau de 64 px que `AppSidebarShell` trace en haut de la colonne ; son trait bas
  prolonge celui de l'en-tête de la barre latérale (croix aux intersections). Pas de trait
  sous le titre ; sous-titre et actions suivent sous le bandeau. À l'impression, le titre
  reprend sa place dans le flux.
- **En-têtes de tableau** (`TableHead`) : police pixel, capitales.
- **Puces** `.px-chip` à coins doux (`--on` pour la variante pleine), point clignotant `.px-dot`,
  ligne à survol `.px-row`, croix d'angle sur un encart `.px-corners`.

## Mouvement

Transitions courtes (0,15 s) ou par paliers. Toute animation respecte
`prefers-reduced-motion` (règle globale dans `main.css`, garde à prévoir côté GSAP).

## Composants d'interface (shadcn-vue)

Les composants viennent de [shadcn-vue](https://www.shadcn-vue.com/) : leurs **sources
sont dans le dépôt**, sous `components/ui/`, et s'utilisent sans préfixe ni import
(`<Button>`, `<Dialog>`, `<Input>`… enregistrés par le module `shadcn-nuxt`). Ils reposent
sur Reka UI et Tailwind. On en ajoute un avec `npx shadcn-vue@latest add <nom>`
(`components.json`), puis on l'accorde à la charte : c'est du code à nous, pas une
dépendance à thémer.

Ce qui a été réglé par rapport au registre, et qu'un composant ajouté doit suivre :

- **Boutons** (`Button`) rectangulaires à 7,5 px de rayon (`rounded-md`), plats. Variantes : `default` (aplat sombre, action
  principale), `brand` (aplat jaune à texte noir, rare), `outline`, `secondary`, `ghost`,
  `link`, `destructive`, `destructive-ghost`. Tailles `xs` à `xl` et `icon-xs` à `icon-lg`
  (carré arrondi). Trois ajouts maison : `to` (rend un `NuxtLink`), `loading` (spinner à la place
  de l'icône) et `type="button"` par défaut (un bouton ne soumet un formulaire que si on
  écrit `type="submit"`).
- **Badges** (`Badge`) : vraies pastilles rondes, aplat de couleur pleine à texte blanc,
  en Stack Sans Text, sans capitales forcées (décision du 2026-12-14 : plus de fonds teintés
  ni de police pixel). Tons `secondary` (gris, par défaut), `success` (vert), `warning`
  (orange), `destructive` (rouge), `info` (bleu), `brand` (jaune, seul à texte noir),
  `outline` (trait, sans fond).
- **Alertes** (`Alert`) teintées, mêmes tons.
- **Champs** (`Input`, `Textarea`, `SelectTrigger`, `SearchSelect`) : plats (pas d'ombre),
  36 px par défaut (32 en `sm`, 40 en `lg`), pleine largeur, anneau jaune au focus. Un
  bouton posé à côté d'un champ de même taille a la même hauteur.
- **Formulaires** : `Form` (`:state`, `:schema` Zod, `@submit` reçoit `{ data }`) et
  `FormField` (`label`, `name`, `required`, `help`, `error`) sont des compositions maison
  au-dessus des primitives `Field*` : la validation reste portée par les schémas Zod de
  `shared/utils/`, sans bibliothèque de formulaires.
- **`SearchSelect`** : liste avec recherche (choix simple ou multiple, groupes), composée
  des pièces `Combobox*`.
- **Modales** (`Dialog`) : coins à 14 px, défilement interne si le contenu dépasse l'écran.
- **Onglets** (`Tabs`) : segment à petit rayon, accordé aux boutons.
- **Toasts** : `toast` de `vue-sonner` (`toast.success('Titre', { description })`), la pile
  `<Toaster>` est montée dans `app.vue`.
- **Icônes** : `<Icon name="i-lucide-…">` (`@nuxt/icon`, collection locale) dans l'app ;
  les sources shadcn importent `@lucide/vue`. Les deux sont embarquées, aucun appel réseau.
  Les sélecteurs d'icône des composants visent `:is(svg,.iconify)` pour couvrir les deux.

### Jetons de couleur

Deux vocabulaires cohabitent, le second branché sur le premier dans `main.css` :

- celui de l'**app** — variables `--ui-*` (`--ui-bg`, `--ui-bg-elevated`, `--ui-text-muted`,
  `--ui-border`, `--ui-primary`…) et classes `text-muted`, `text-dimmed`, `text-toned`,
  `bg-elevated`, `bg-accented`, `border-accented`… — utilisé dans les pages ;
- celui de **shadcn** — `bg-background`, `text-foreground`, `text-muted-foreground`,
  `bg-accent`, `border-input`, `ring-ring`, `bg-primary text-primary-foreground`… —
  utilisé dans `components/ui/`.

Un thème se change donc à un seul endroit : les `--ui-*` de `:root` et `.dark`. Le préfixe
`--ui-` est hérité de Nuxt UI (retiré en décembre 2026) ; il a été gardé parce que
l'échelle de l'app (dimmed / muted / toned / highlighted) est plus fine que celle de
shadcn, et qu'un renommage aurait touché toutes les pages sans rien changer à l'écran.
