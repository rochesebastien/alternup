<script setup lang="ts">
import type { BadgeVariants } from '~/components/ui/badge'
import type { AttendanceStatus } from '~/shared/utils/enums'
import { attendanceStatusColor, attendanceStatusLabel } from '~/shared/utils/attendance'

const props = defineProps<{
  status: string | null
  minutesLate?: number | null
}>()

const statusEnum = computed<AttendanceStatus | null>(
  () => (props.status ? (props.status as AttendanceStatus) : null)
)

type AttendanceColor = ReturnType<typeof attendanceStatusColor>

// Couleur sémantique du statut → variante du Badge.
const BADGE_VARIANTS: Record<AttendanceColor, BadgeVariants['variant']> = {
  success: 'success',
  error: 'destructive',
  warning: 'warning',
  neutral: 'secondary'
}

const variant = computed<BadgeVariants['variant']>(() =>
  BADGE_VARIANTS[statusEnum.value ? attendanceStatusColor(statusEnum.value) : 'neutral']
)

const label = computed<string>(() => {
  if (!statusEnum.value) return 'Non pointé'
  if (statusEnum.value === 'retard' && props.minutesLate != null) {
    return `Retard (${props.minutesLate}min)`
  }
  return attendanceStatusLabel(statusEnum.value)
})
</script>

<template>
  <Badge :variant="variant">
    {{ label }}
  </Badge>
</template>
