import type { VariantProps } from "class-variance-authority"
import { cva } from "class-variance-authority"

export { default as Badge } from "./Badge.vue"

// Badges : police pixel en capitales, coins doux (docs/design.md). Les tons
// sémantiques sont teintés (fond à 10 %, trait à 25 %) : lisibles dans les deux
// thèmes. `brand` est l'aplat jaune à texte noir, à réserver à une mise en avant.
export const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-md border px-2 py-1 font-pixel text-xs leading-none font-normal uppercase tracking-[0.04em] whitespace-nowrap transition-colors [&>:is(svg,.iconify)]:pointer-events-none [&>:is(svg,.iconify)]:size-3 [&>:is(svg,.iconify)]:shrink-0",
  {
    variants: {
      variant: {
        brand: "border-transparent bg-primary text-primary-foreground",
        secondary: "border-border bg-secondary text-secondary-foreground",
        outline: "border-input text-foreground",
        destructive: "border-destructive/25 bg-destructive/10 text-destructive",
        success: "border-success/25 bg-success/10 text-success",
        warning: "border-warning/40 bg-warning/15 text-yellow-800 dark:text-warning",
        info: "border-info/25 bg-info/10 text-info",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  },
)
export type BadgeVariants = VariantProps<typeof badgeVariants>
