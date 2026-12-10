<template>
  <Badge :variant="BADGE_VARIANTS[reportStatusColor(status as ReportStatus)]">
    {{ reportStatusLabel(status as ReportStatus) }}
  </Badge>
</template>

<script setup lang="ts">
import type { BadgeVariants } from '~/components/ui/badge'
import type { ReportStatus } from '~/shared/utils/enums'
import {
  reportStatusColor,
  reportStatusLabel
} from '~/shared/utils/progress-reports'

defineProps<{ status: string }>()

// Couleur sémantique du statut → variante du Badge.
const BADGE_VARIANTS: Record<ReturnType<typeof reportStatusColor>, BadgeVariants['variant']> = {
  neutral: 'secondary',
  info: 'info',
  success: 'success',
  warning: 'warning'
}
</script>
