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
        size: {
          xs: { base: 'px-3' },
          sm: { base: 'px-4' },
          md: { base: 'px-5' },
          lg: { base: 'px-6' },
          xl: { base: 'px-7' }
        }
      },
      compoundVariants: [
        // Icône seule : un disque, pas une pilule étirée par le padding.
        { square: true, size: 'xs', class: 'px-1' },
        { square: true, size: 'sm', class: 'px-1.5' },
        { square: true, size: 'md', class: 'px-1.5' },
        { square: true, size: 'lg', class: 'px-2' },
        { square: true, size: 'xl', class: 'px-2' },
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
