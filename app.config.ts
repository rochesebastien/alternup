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
    // Style « pixel » (docs/design.md) : tout est carré (`--ui-radius: 0`), seuls
    // les boutons gardent un rayon — 8 px, 10 px pour les grands — et un relief
    // interne (`.btn-relief`, assets/css/main.css), comme le `.btn` du portfolio.
    button: {
      slots: {
        base: 'rounded-[8px] font-medium tracking-[-0.01em]'
      },
      variants: {
        // Padding horizontal plus généreux pour matcher la respiration de la home
        size: {
          xs: { base: 'px-3' },
          sm: { base: 'px-4' },
          md: { base: 'px-5' },
          lg: { base: 'px-6 rounded-[10px]' },
          xl: { base: 'px-7 rounded-[10px]' }
        }
      },
      compoundVariants: [
        // Primary jaune → texte noir (pas inverted/blanc) pour la lisibilité
        {
          color: 'primary',
          variant: 'solid',
          class: 'btn-relief btn-relief--primary text-[var(--px-ink)] bg-[var(--ui-primary)] hover:bg-[color-mix(in_oklab,var(--ui-primary),white_18%)] focus-visible:outline-[var(--ui-primary)]'
        },
        { color: 'neutral', variant: 'solid', class: 'btn-relief' },
        { color: 'error', variant: 'solid', class: 'btn-relief' },
        { color: 'success', variant: 'solid', class: 'btn-relief' },
        // Outline neutre : fond elevated + bordure ui-border, relief discret
        // (le `.btn-w` blanc du portfolio).
        {
          color: 'neutral',
          variant: 'outline',
          class: 'btn-relief btn-relief--flat bg-[var(--ui-bg-elevated)] border border-[var(--ui-border)] text-[var(--ui-text)] hover:bg-[var(--ui-bg-elevated)] hover:border-[var(--ui-border-accented)]'
        }
      ],
      defaultVariants: {
        size: 'md'
      }
    },
    // Badges = puces du portfolio : carrées, police pixel en capitales.
    badge: {
      slots: {
        base: 'rounded-none font-pixel font-normal uppercase tracking-[0.04em]'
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
        root: 'rounded-none shadow-none'
      }
    }
  }
})
