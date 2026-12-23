<template>
  <!-- Visite : date, personne, statut ; compte rendu et suites en deux colonnes dessous. -->
  <article class="app-x border-b py-5">
    <div class="flex flex-wrap items-center gap-4">
      <DateTile :date="visit.scheduledAt" />
      <div class="min-w-0 flex-1 basis-52">
        <p class="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg font-medium">
          {{ person?.firstName }} {{ person?.lastName }}
          <VisitStatusBadge :status="visit.status" />
        </p>
        <p class="text-[15px] text-muted">
          {{ [visitModeLabel(visit.mode), formatHourFr(visit.scheduledAt), visit.location].filter(Boolean).join(', ') }}
        </p>
      </div>
      <slot />
    </div>
    <dl v-if="visit.summary || visit.nextSteps" class="mt-4 grid gap-x-10 gap-y-4 bg-muted p-5 text-base sm:ml-[68px] sm:grid-cols-2">
      <div v-if="visit.summary">
        <dt class="text-sm text-muted">Compte rendu</dt>
        <dd class="mt-1 whitespace-pre-line">{{ visit.summary }}</dd>
      </div>
      <div v-if="visit.nextSteps">
        <dt class="text-sm text-muted">Prochaines étapes</dt>
        <dd class="mt-1 whitespace-pre-line">{{ visit.nextSteps }}</dd>
      </div>
    </dl>
  </article>
</template>

<script setup lang="ts">
import { formatHourFr } from '~/shared/utils/dates'
import { visitModeLabel } from '~/shared/utils/tutor-visits'

defineProps<{
  visit: {
    scheduledAt: string
    mode: string | null
    location: string | null
    status: string
    summary: string | null
    nextSteps: string | null
  }
  person?: { firstName: string; lastName: string }
}>()
</script>
