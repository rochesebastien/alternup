import type { VariantProps } from "class-variance-authority"
import { cva } from "class-variance-authority"

export { default as Badge } from "./Badge.vue"

// Badges : vraies pastilles (docs/design.md), aplat de couleur pleine à texte
// blanc, en Stack Sans Text, sans capitales forcées. Pas de fond teinté. Seule
// exception au texte blanc : `brand`, l'aplat jaune, porte du texte noir.
export const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full px-2.5 py-0.5 font-sans text-xs leading-5 font-medium whitespace-nowrap transition-colors [&>:is(svg,.iconify)]:pointer-events-none [&>:is(svg,.iconify)]:size-3.5 [&>:is(svg,.iconify)]:shrink-0",
  {
    variants: {
      variant: {
        brand: "bg-primary text-primary-foreground",
        secondary: "bg-neutral-600 text-white dark:bg-neutral-500",
        outline: "border border-input text-foreground",
        destructive: "bg-red-600 text-white",
        success: "bg-green-700 text-white",
        warning: "bg-orange-700 text-white",
        info: "bg-blue-600 text-white",
      },
    },
    defaultVariants: {
      variant: "secondary",
    },
  },
)
export type BadgeVariants = VariantProps<typeof badgeVariants>
