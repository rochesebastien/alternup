<template>
  <div>
    <PageHeader v-if="!overview" title="Fiche" :parent="parent" />
    <PageLoader v-if="status === 'pending'" />

    <Alert v-else-if="error" variant="destructive" class="app-alert">
      <AlertTitle class="line-clamp-none">{{ error.statusMessage ?? 'Fiche introuvable' }}</AlertTitle>
      <AlertDescription>
        Cette personne n'existe pas ou n'est pas sous votre responsabilité.
      </AlertDescription>
    </Alert>

    <template v-else-if="overview">
      <PageHeader
        :title="`${overview.student.firstName} ${overview.student.lastName}`"
        :subtitle="overview.student.addedAt
          ? `${overview.student.role}, sous votre responsabilité depuis le ${formatDayLong(overview.student.addedAt)}.`
          : overview.student.role"
        :parent="parent"
      >
        <template #lead>
          <UserAvatar :person="overview.student" size="xl" />
          <RiskBadge :level="overview.risk.level" :score="overview.risk.score" />
        </template>
        <template #aside>
          <a :href="`mailto:${overview.student.email}`" class="text-[15px] break-all text-muted hover:text-[var(--ui-text)]">
            {{ overview.student.email }}
          </a>
        </template>
        <template #actions>
          <Button :to="`/tuteur/alternants/${overview.student.id}/livret`">
            <Icon name="i-pixel-book-bookmark-solid" />
            Livret
            <i class="px-ic px-ic--next ml-1.5 text-xs" aria-hidden="true" />
          </Button>
          <Button v-if="overview.links.conversation" variant="outline" :to="overview.links.conversation">
            <Icon name="i-pixel-envelope-solid" />
            Écrire
          </Button>
        </template>
      </PageHeader>

      <OverviewPanels :overview="overview" presences-to="/tuteur/presences">
        <section v-if="overview.risk.reasons.length" class="on-ink app-ink border-b sm:grid sm:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[348px_minmax(0,1fr)]">
          <div class="relative grid min-h-[140px] place-items-center overflow-hidden" aria-hidden="true">
            <PixelMosaic :seed="19" tone="ink" :cols="22" :rows="16" />
            <PixelIcon name="exclamation-triangle" :size="72" class="relative" />
          </div>
          <div class="app-x py-7">
            <h2 class="text-2xl font-medium">Signaux de décrochage</h2>
            <ul class="mt-4">
              <li v-for="(reason, index) in overview.risk.reasons" :key="index" class="flex items-baseline gap-3.5 border-t py-2.5 text-base">
                <span class="px-bullet relative -top-px" aria-hidden="true" />
                {{ reason }}
              </li>
            </ul>
          </div>
        </section>
      </OverviewPanels>
    </template>
  </div>
</template>

<script setup lang="ts">
import { formatDayLong } from '~/shared/utils/dates'
import type { StudentOverview } from '~/shared/utils/overview'

const route = useRoute()
const parent = { label: 'Alternants', to: '/tuteur/alternants' }

const { data: overview, error, status } = await useFetch<StudentOverview>(
  () => `/api/users/${route.params.id}/overview`
)
</script>
