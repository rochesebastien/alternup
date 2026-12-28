# Design — système visuel

> Depuis le 2026-12-23, toute l'application suit une seule grammaire, inspirée de la mise
> en page de mistral.ai : des cellules bord à bord séparées par des traits. Le site public
> et les espaces connectés ont chacun leur section ci-dessous.

Référence du système visuel d'Alternup : un **hybride** de trois sources, aux **couleurs
Alternup** (jaune de marque `#F1DE02`, neutres, thèmes clair et sombre). Les valeurs font
foi dans `assets/css/main.css` (jetons et classes) et dans les sources des composants,
`components/ui/` (shadcn-vue, voir « Composants d'interface » plus bas).

| Source | Ce qu'on en garde |
| --- | --- |
| Portfolio de l'auteur | Grille de traits 1 px, nav en cellules à arc de pixels, polices, libellés pixel, mot encadré |
| herdr.dev | Formes rondes, cartes à rayon doux, titres en deux tons, beaucoup d'air |
| Alternup | Couleurs, thème sombre, densité d'une application de gestion |

## Principes

- **Grille à angle droit.** Les blocs occupent toute la largeur et se touchent : ni carte,
  ni gouttière, ni colonne centrée. Un trait de 1 px sépare deux blocs, une seule fois.
- **Formes douces dans la grille.** `--ui-radius: 0.3125rem` : cartes et panneaux à 10 px
  (`rounded-lg`), champs et boutons à 7,5 px (`rounded-md`) : boutons
  rectangulaires à petit rayon, plats, sans relief (décision du 2026-12-12, sur le modèle
  de l'en-tête Firecrawl). Avatars, pastilles, compteurs, points et barres de
  progression sont ronds. **Ne jamais rendre carré un élément rond** : c'est la grille qui
  porte l'angle droit, pas les objets posés dessus.
- **Pas de traits superflus.** Les liens de la nav sont des cellules séparées par des
  traits, tout comme les outils de l'en-tête (nouveautés, notifications, thème). Ailleurs,
  un groupe de boutons-icônes n'est pas encadré.
- **Un seul jaune, jamais en texte.** Sur fond clair il est illisible : il sert en aplat
  (texte `--px-ink` dessus) ou en trait. Pour mettre un mot en avant : `.px-mark` (aplat
  jaune, police Notch).
- **Le pixel comme motif.** Petits libellés en police pixel, arc de pixels au survol de
  la nav, apparitions par paliers (`steps()`), icônes `public/icons/px-*.svg` (`.px-ic`).
- **Plat.** Un trait plutôt qu'une ombre ; ni dégradé lisse ni flou. Le seul dégradé est celui
  des mosaïques, découpé en cases. Seule la
  pastille du sélecteur d'apprenant, qui flotte réellement, garde `.dock-elevation`.

## Typographie

Polices auto-hébergées en woff2 dans `public/fonts/` (aucun CDN).

| Police | Jeton / classe | Rôle |
| --- | --- | --- |
| Stack Sans Text | `font-sans` | Texte courant |
| Stack Sans Headline | `font-display`, `h1`–`h3` par défaut | Titres, poids 500, interlettrage serré |
| Stack Sans Notch | `font-notch` | Mot mis en avant (`.px-mark`) |
| Geist Pixel Circle | `font-pixel`, `px-label` | Libellés 12 px capitales, rares |
| Geist Mono | `font-mono` | Code, valeurs techniques |

Les Stack Sans n'ont pas de glyphes flèche (`→`, `↗`) : utiliser une icône.

## Espaces connectés

Même grammaire que le site public, à la densité d'une application. Marge latérale : 20 px,
32 px dès 768 px (`.app-x`). Classes dans la couche « Espaces connectés » de `main.css`.

- **Barre latérale** (`AppSidebarShell`, `AppSidebar`, composant `sidebar` de shadcn-vue) :
  logo et bouton de repli en tête (56 px), modules de l'espace puis groupe « Suivi » ; liens
  bord à bord, page courante en aplat gris avec un trait jaune à gauche et un chevron. Pied :
  carte « Onboarding à terminer » tant que le questionnaire est reporté, puis le compte.
  Repliable en icônes (Ctrl/⌘ + B, cookie `sidebar_state` lu au rendu serveur) ; tiroir sous
  `md`. Liens : `useSpaceNav()` ; menu du compte : `useAccountMenu()`.
- **Bandeau du haut** : 56 px. À gauche le fil d'Ariane (espace, ou page parente donnée par
  la prop `parent` de `PageHeader`), à droite « Nouveautés », cloche et thème en cellules.
- **En-tête de page** (`PageHeader`) : titre de 44 px et une phrase. À droite, une cellule
  grise porte les actions (slot `actions`) ou une information (slot `aside`).
- **Section** (`AppSection`) : titre de 22 px, note à droite, contenu bord à bord. Deux
  colonnes avec `.app-split` (5/8 et 3/8).
- **Rangées** (`.app-row`) : une liste est une suite de rangées séparées par un trait.
  `DateTile`, `UserAvatar` ou `.app-tile` en tête, statut ou action en bout. Au-delà d'une
  douzaine, `useShowMore` et `ShowMore` affichent la suite à la demande.
- **Chiffres clés** (`.app-kpis` + `StatCard`) : `highlight` pose le trait jaune sur celui
  qui appelle une action. Une valeur inconnue s'écrit « - », jamais 0.
- **Onglets** (`.app-tabs`), **filtres à choix unique** (`FacetList`, avec le nombre de
  résultats), **bloc noir** (`.app-ink`), **vide** (`EmptyState`, pictogramme et une phrase).
- **Graphiques** (`TrendChart`, `BarChart`) : une seule encre, dernier point en jaune.
- **Sélecteur d'apprenant** (tuteur, `LearnerDock`) : pastille ronde flottante en bas à
  droite, aplat jaune et avatar, inversée une fois ouverte ; panneau avec recherche. Seule
  surface à relief (`.dock-elevation`).
- **Dates** : `shared/utils/dates.ts` (heure de Paris, « 12 déc. », « 9 h 30 », « 1er »).
- **Impression** (livret, bulletins) : `print-only`, `print-avoid-break`,
  `print-page-break` ; les marges de page disparaissent.

## Site public

Pages pleine largeur, découpées par des traits de 1 px, sans colonne centrée. Marge
latérale : 20 px, 40 px dès 1024 px.

- **Barre du haut** (`AppShell` → `SiteHeader`) : cellules de 56 px bord à bord, outils
  compris, et « Créer un compte » en aplat jaune. Arc de pixels au survol des liens
  (`NavPixelFill`), aplat gris sur la page courante. Les cellules de gauche ont une
  **largeur fixe** : les traits du haut de l'accueil prolongent les leurs (verticale sous
  le bord du logo, cercle sous celui d'« Apprenants »). Changer un libellé impose de
  recaler `width` dans `SiteHeader` et les tracés de `pages/index.vue`. Sous 1024 px, menu
  déroulant en lignes de 56 px.
- **Nœuds** (`.px-node`) : carrés noirs de 5 px aux croisements de traits. Ils sont
  réservés au site public.
- **Boutons** (`SiteButton`, taille `2xl`) : 48 px, chevron en pixels à droite. Noir pour
  l'action principale, gris pour la secondaire, jaune seulement sur le bandeau sombre.
- **Cellules, pas de cartes** : des blocs sans rayon ni gouttière, séparés par un trait de
  1 px (`grid gap-px` sur fond de trait). La première, ou l'active, porte un petit trait
  jaune en haut à gauche (`.px-tab`).
- **Pixels** (`shared/utils/pixels.ts`, composants `components/pixel/`) : `PixelIcon`
  (pictogramme d'une seule encre, noire sur clair, blanche sur sombre et sous `.on-ink`, à
  une taille multiple de 24), `PixelMosaic` (dégradé ondulé en petites cases à léger relief,
  tirage à graine fixe, tons jaune, pâle, noir ou gris), `PixelStairs` (escalier, case
  réglée par `--u`), `PixelWave` (vague du logo). **Jamais de jaune dans une icône.**
- **Panneaux** (`SitePanel` + `SiteMock`) : un extrait d'interface fictif, en carte à
  10 px de rayon, posé sur une mosaïque.
- **« Sans / Avec Alternup »** (`SiteCompare`, `SiteCables`) : éléments à attraper, reliés
  par des câbles élastiques. Géométrie et physique dans `shared/utils/cables.ts`, pur et
  testé ; la boucle d'animation s'arrête au repos, sans oscillation si l'utilisateur a
  réduit les animations.
- **Bandeau sombre** `#161615` (traits `#343432`, texte secondaire `#ABABA8`), identique
  dans les deux thèmes.
- **Pied de page** (`SiteFooter`) : trois colonnes de liens, puis la vague du logo en
  très grand, qui sort du cadre à droite et en bas. Sur l'accueil et les fonctionnalités
  seulement.
- **Titres** : `.t-hero`, `.t-page`, `.t-section`, `.t-cta`.

### Rédaction

Vouvoiement. Une phrase simple et courte qui dit une seule chose, sans point à la fin d'un
titre. **Jamais de formule en miroir** (« A, et son contraire B », « positif, mais
négatif ») : « Un seul dossier, du premier jour au diplôme » devient « Votre dossier vous
suit jusqu'à votre diplôme ». Un bouton annonce la page où il mène.

## Mouvement

Transitions courtes (0,15 s) ou par paliers. Toute animation respecte
`prefers-reduced-motion` (règle globale dans `main.css`, `gsap.matchMedia` côté GSAP).

L'accueil et les pages de connexion sont animés par GSAP (`composables/useSiteMotion.ts`), à partir d'attributs posés
dans le gabarit : `data-intro` (cascade au chargement), `data-trace` et `data-node` (traits
de construction), `data-stairs` (cases qui montent), `data-drop` (pictogrammes qui tombent), `data-reveal` (apparition au défilement,
`"wipe"` pour les panneaux). La classe `motion-wait` masque ces éléments dès le rendu
serveur, avec un affichage de secours à 4 s. Les cellules et leurs traits restent en place :
seul leur contenu apparaît.

Les pictogrammes qui tombent ont un vrai poids (`lib/falling-icons.ts`, matter-js) : ils
rebondissent, basculent, s'entassent, et on peut les attraper et les lancer. Leur contour est
dans `ICON_HULLS`. En animations réduites, ils restent posés sur leur marche. La vague du
pied de page est noire et passe au jaune sous la souris.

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
  `link`, `destructive`, `destructive-ghost`. Tailles `xs` à `2xl` (site public) et `icon-xs` à `icon-lg`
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
- **Icônes** : [Pixel Icon Library](https://pixeliconlibrary.com) de HackerNoon partout,
  par `<Icon name="i-pixel-…-solid">` (`@nuxt/icon`, collection locale, aucun appel réseau).
  La version pleine reste lisible à 16 px ; seule exception, `i-pixel-search`. La croix de
  fermeture est `times` (`x` est le logo du réseau social), le calendrier quadrillé
  `calender`. Un composant ajouté par la CLI importe `@lucide/vue` : remplacer ses icônes.
  Licence CC BY 4.0 : la mention du pied de page est obligatoire.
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
