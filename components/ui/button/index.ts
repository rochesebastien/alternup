import type { VariantProps } from "class-variance-authority"
import { cva } from "class-variance-authority"

export { default as Button } from "./Button.vue"

// Boutons rectangulaires à petit rayon (7,5 px), plats (docs/design.md) : ni relief ni ombre. Le jaune de
// marque ne porte que du texte noir (`primary-foreground`), jamais l'inverse.
// `:is(svg,.iconify)` : les icônes viennent aussi bien de @lucide/vue (<svg>)
// que de <Icon> (@nuxt/icon, <span class="iconify">).
export const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium tracking-[-0.01em] transition-colors outline-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_:is(svg,.iconify)]:pointer-events-none [&_:is(svg,.iconify)]:shrink-0 [&_:is(svg,.iconify):not([class*='size-'])]:size-4 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-[loading]:[&>:is(svg,.iconify):not([data-spinner])]:hidden",
  {
    variants: {
      variant: {
        // Action principale : aplat sombre (clair en thème sombre).
        default:
          "bg-inverted text-inverted hover:bg-inverted/90",
        // Aplat jaune de marque, à texte noir : rare, pour l'appel à l'action phare.
        brand:
          "bg-primary text-primary-foreground hover:bg-[color-mix(in_oklab,var(--primary),black_8%)]",
        destructive:
          "bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive",
        "destructive-ghost":
          "text-destructive hover:bg-destructive/10 focus-visible:ring-destructive",
        outline:
          "border border-border bg-card text-foreground hover:border-input",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-accent",
        ghost:
          "text-foreground hover:bg-accent hover:text-accent-foreground",
        link: "h-auto! rounded-none px-0! text-muted-foreground underline-offset-4 hover:text-foreground hover:underline",
      },
      size: {
        "default": "h-9 px-4",
        "xs": "h-7 gap-1 px-2.5 text-xs [&_:is(svg,.iconify):not([class*='size-'])]:size-3.5",
        "sm": "h-8 gap-1.5 px-3 text-xs",
        "lg": "h-10 px-5",
        "xl": "h-11 px-6 text-base",
        // Site public (<SiteButton>) : libellé à gauche, chevron à droite.
        "2xl": "h-12 justify-between gap-4 px-4 text-base",
        "icon": "size-9",
        "icon-xs": "size-7 [&_:is(svg,.iconify):not([class*='size-'])]:size-3.5",
        "icon-sm": "size-8",
        "icon-lg": "size-10 [&_:is(svg,.iconify):not([class*='size-'])]:size-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)
export type ButtonVariants = VariantProps<typeof buttonVariants>
