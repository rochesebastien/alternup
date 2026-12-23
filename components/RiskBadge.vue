<script setup lang="ts">
import type { BadgeVariants } from '~/components/ui/badge'
import type { RiskLevel } from '~/shared/utils/risk'
import { riskLevelColor, riskLevelLabel } from '~/shared/utils/risk'

const props = defineProps<{
  level: string | null
  score?: number | null
}>()

const level = computed<RiskLevel>(() => (props.level as RiskLevel | null) ?? 'ok')

// Couleur sémantique du niveau de risque → variante du Badge.
const BADGE_VARIANTS: Record<ReturnType<typeof riskLevelColor>, BadgeVariants['variant']> = {
  success: 'success',
  warning: 'warning',
  error: 'destructive'
}

const variant = computed<BadgeVariants['variant']>(() => BADGE_VARIANTS[riskLevelColor(level.value)])

const label = computed<string>(() => riskLevelLabel(level.value))
</script>

<template>
  <Badge :variant="variant" :title="`Score de risque : ${score ?? 0}/100`">
    {{ label }}<template v-if="score != null && level !== 'ok'"> · {{ score }}</template>
  </Badge>
</template>
