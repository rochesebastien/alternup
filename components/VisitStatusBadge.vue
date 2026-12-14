<template>
  <Badge :variant="BADGE_VARIANTS[visitStatusColor(status as VisitStatus)]">
    {{ visitStatusLabel(status as VisitStatus) }}
  </Badge>
</template>

<script setup lang="ts">
import type { BadgeVariants } from '~/components/ui/badge'
import type { VisitStatus } from '~/shared/utils/enums'
import {
  visitStatusColor,
  visitStatusLabel
} from '~/shared/utils/tutor-visits'

defineProps<{ status: string }>()

// Couleur sémantique du statut → variante du Badge.
const BADGE_VARIANTS: Record<ReturnType<typeof visitStatusColor>, BadgeVariants['variant']> = {
  info: 'info',
  success: 'success',
  neutral: 'secondary'
}
</script>
