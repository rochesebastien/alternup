/**
 * Gabarit des champs de saisie (input, select, menus, textarea), calé sur
 * shadcn/ui : 38 px en `md` (taille par défaut), 34 / 42 / 46 px pour sm / lg / xl.
 * Seul le padding change ; les décalages d'icône (`ps-9`, `pe-9`…) de Nuxt UI
 * restent justes, l'icône étant posée à 12 px du bord comme le texte.
 */
const fieldSizes = {
  sm: { base: 'px-3 py-1.5 gap-1.5', leading: 'ps-3', trailing: 'pe-3' },
  md: { base: 'px-3 py-2 gap-2', leading: 'ps-3', trailing: 'pe-3' },
  lg: { base: 'px-3.5 py-2.5 gap-2', leading: 'ps-3.5', trailing: 'pe-3.5' },
  xl: { base: 'px-4 py-3 gap-2', leading: 'ps-4', trailing: 'pe-4' }
}

const field = { variants: { size: fieldSizes } }

// Textarea : l'icône est calée en haut (`inset-y-*`), au niveau du padding vertical.
const textarea = {
  variants: {
    size: {
      sm: { ...fieldSizes.sm, leading: 'ps-3 inset-y-1.5', trailing: 'pe-3 inset-y-1.5' },
      md: { ...fieldSizes.md, leading: 'ps-3 inset-y-2', trailing: 'pe-3 inset-y-2' },
      lg: { ...fieldSizes.lg, leading: 'ps-3.5 inset-y-2.5', trailing: 'pe-3.5 inset-y-2.5' },
      xl: { ...fieldSizes.xl, leading: 'ps-4 inset-y-3', trailing: 'pe-4 inset-y-3' }
    }
  }
}

// InputNumber déclare ses tailles en chaîne simple (slot `base` implicite).
const inputNumber = {
  variants: {
    size: {
      sm: fieldSizes.sm.base,
      md: fieldSizes.md.base,
      lg: fieldSizes.lg.base,
      xl: fieldSizes.xl.base
    }
  }
}

export default defineAppConfig({
  ui: {
    colors: {
      primary: 'brand',
      neutral: 'neutral'
    },
    // Le viewport des toasts est `fixed` et ancré à droite (`right-4`) : comme la
    // nav, il échappe à la compensation que Reka applique au body pendant un
    // verrou de scroll et glisse de la largeur de la scrollbar dès qu'une modale
    // est ouverte. `scroll-lock-shift` (margin-right) et non `-pad` : la boîte est
    // détachée du bord, on la déplace entière au lieu de creuser son intérieur.
    // La classe est un no-op hors verrou. Voir assets/css/main.css.
    toaster: {
      slots: {
        viewport: 'scroll-lock-shift'
      }
    },
    // Boutons en pilule, plats (herdr.dev) : ni relief ni ombre.
    button: {
      slots: {
        base: 'rounded-full font-medium tracking-[-0.01em]'
      },
      variants: {
        // Padding horizontal plus généreux pour matcher la respiration de la home
        // Même hauteur que les champs voisins (shadcn/ui : h-9 / h-10), padding
        // horizontal généreux de pilule.
        size: {
          xs: { base: 'px-3 py-1' },
          sm: { base: 'px-4 py-1.5' },
          md: { base: 'px-5 py-2' },
          lg: { base: 'px-6 py-2.5' },
          xl: { base: 'px-7 py-3' }
        }
      },
      compoundVariants: [
        // Icône seule : un disque, pas une pilule étirée par le padding.
        { square: true, size: 'xs', class: 'p-1' },
        { square: true, size: 'sm', class: 'p-1.5' },
        { square: true, size: 'md', class: 'p-2' },
        { square: true, size: 'lg', class: 'p-2.5' },
        { square: true, size: 'xl', class: 'p-3' },
        // Primary jaune → texte noir (pas inverted/blanc) pour la lisibilité
        {
          color: 'primary',
          variant: 'solid',
          class: 'text-[var(--px-ink)] bg-[var(--ui-primary)] hover:bg-[color-mix(in_oklab,var(--ui-primary),black_8%)] focus-visible:outline-[var(--ui-primary)]'
        },
        // Outline neutre : fond elevated + bordure ui-border
        {
          color: 'neutral',
          variant: 'outline',
          class: 'bg-[var(--ui-bg-elevated)] border border-[var(--ui-border)] text-[var(--ui-text)] hover:bg-[var(--ui-bg-elevated)] hover:border-[var(--ui-border-accented)]'
        }
      ],
      defaultVariants: {
        size: 'md'
      }
    },
    input: field,
    inputMenu: field,
    inputNumber,
    select: field,
    selectMenu: field,
    textarea,
    // Onglets : déclencheurs un peu plus aérés.
    tabs: {
      variants: {
        size: {
          xs: { trigger: 'px-2.5 py-1' },
          sm: { trigger: 'px-3 py-1.5' },
          md: { trigger: 'px-3.5 py-2' },
          lg: { trigger: 'px-4 py-2.5' },
          xl: { trigger: 'px-4 py-3' }
        }
      }
    },
    // Badges : police pixel en capitales, coins doux.
    badge: {
      slots: {
        base: 'font-pixel font-normal uppercase tracking-[0.04em]'
      }
    },
    // En-têtes de tableau en libellé pixel, comme les autres petits libellés.
    table: {
      slots: {
        th: 'font-pixel text-xs font-normal uppercase tracking-[0.04em] text-[var(--ui-text-muted)]'
      }
    },
    // Cartes plates : un trait, jamais d'ombre.
    card: {
      slots: {
        root: 'shadow-none'
      }
    }
  }
})
