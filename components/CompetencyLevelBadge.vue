<script setup lang="ts">
import type { BadgeVariants } from '~/components/ui/badge'
import type { CompetencyLevel } from '~/shared/utils/enums'
import { competencyLevelColor, competencyLevelLabel } from '~/shared/utils/competencies'

const props = defineProps<{ level: string | null }>()

const levelEnum = computed<CompetencyLevel | null>(
  () => (props.level ? (props.level as CompetencyLevel) : null)
)

// Couleur sémantique du niveau → variante du Badge.
const BADGE_VARIANTS: Record<ReturnType<typeof competencyLevelColor>, BadgeVariants['variant']> = {
  neutral: 'secondary',
  warning: 'warning',
  info: 'info',
  success: 'success'
}
</script>

<template>
  <Badge v-if="levelEnum" :variant="BADGE_VARIANTS[competencyLevelColor(levelEnum)]">
    {{ competencyLevelLabel(levelEnum) }}
  </Badge>
  <Badge v-else>
    Non évalué
  </Badge>
</template>
