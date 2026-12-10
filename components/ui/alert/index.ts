import type { VariantProps } from "class-variance-authority"
import { cva } from "class-variance-authority"

export { default as Alert } from "./Alert.vue"
export { default as AlertDescription } from "./AlertDescription.vue"
export { default as AlertTitle } from "./AlertTitle.vue"

// Alertes teintées (fond à 10 %, sans trait) : `destructive` pour une erreur,
// `success`, `warning`, `info` pour le reste, `default` pour une note neutre.
export const alertVariants = cva(
  "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border border-transparent px-4 py-3 text-sm has-[>:is(svg,.iconify)]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>:is(svg,.iconify)]:gap-x-3 [&>:is(svg,.iconify)]:size-4 [&>:is(svg,.iconify)]:translate-y-0.5 [&>:is(svg,.iconify)]:text-current",
  {
    variants: {
      variant: {
        default: "border-border bg-card text-card-foreground",
        destructive: "bg-destructive/10 text-destructive *:data-[slot=alert-description]:text-destructive/90",
        success: "bg-success/10 text-success *:data-[slot=alert-description]:text-success/90",
        warning: "bg-warning/15 text-yellow-800 dark:text-warning *:data-[slot=alert-description]:text-yellow-800/90 dark:*:data-[slot=alert-description]:text-warning/90",
        info: "bg-info/10 text-info *:data-[slot=alert-description]:text-info/90",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

export type AlertVariants = VariantProps<typeof alertVariants>
