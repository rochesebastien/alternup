<template>
  <NuxtLink :to="to" class="app-row">
    <UserAvatar v-if="report.student" :person="report.student" />
    <span v-else class="app-tile" aria-hidden="true"><Icon name="i-pixel-notebook-solid" class="size-[18px]" /></span>
    <span class="min-w-0 flex-1">
      <span class="block text-base font-medium sm:truncate">{{ report.title }}</span>
      <span class="block text-[15px] text-muted">
        <template v-if="report.student">{{ report.student.firstName }} {{ report.student.lastName }}, du</template><template v-else>Du</template> {{ formatDay(report.periodStart) }} au {{ formatDay(report.periodEnd) }}
      </span>
    </span>
    <ReportStatusBadge :status="report.status" />
    <i class="px-ic px-ic--next text-xs max-sm:hidden" aria-hidden="true" />
  </NuxtLink>
</template>

<script setup lang="ts">
import { formatDay } from '~/shared/utils/dates'

defineProps<{
  to: string
  report: {
    title: string
    status: string
    periodStart: string
    periodEnd: string
    student?: { firstName: string; lastName: string }
  }
}>()
</script>
