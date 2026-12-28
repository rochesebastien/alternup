<template>
  <div v-if="summary">
    <PageHeader title="Tableau de bord" subtitle="Votre progression et vos échéances.">
      <div class="mt-10">
        <p class="px-label">Prochaine session</p>
        <template v-if="next">
          <p class="mt-2 font-display text-2xl leading-tight font-medium tracking-[-0.025em] text-balance md:text-[26px]">
            {{ next.title }} avec {{ next.tutor.firstName }} {{ next.tutor.lastName }}
          </p>
          <p class="mt-1.5 text-[17px] text-muted">
            Le {{ formatDay(next.startTime) }}, de {{ formatHourFr(next.startTime) }} à {{ formatHourFr(next.endTime) }}.
          </p>
        </template>
        <p v-else class="mt-2 text-[17px] text-muted">Aucune session planifiée.</p>
        <Button to="/alternant/calendar" size="xl" class="mt-5 px-4 text-[15px]">
          Voir au calendrier
          <i class="px-ic px-ic--next ml-2 text-xs" aria-hidden="true" />
        </Button>
      </div>
      <template #art>
        <PixelMosaic :seed="41" :cols="24" :rows="18" />
        <PixelStairs
          class="!absolute right-0 bottom-0 [--u:76px]"
          :steps="[1, 2, 3]"
          :colors="['#0C0C0D']"
          :icons="[{ name: 'calender', step: 0 }, { name: 'briefcase', step: 1 }, { name: 'graduation-cap', step: 2 }]"
        />
      </template>
    </PageHeader>

    <div class="app-kpis">
      <StatCard
        v-for="(stat, i) in summary.stats"
        :key="stat.key"
        :label="stat.label"
        :value="stat.value"
        :hint="stat.hint"
        :highlight="i === 0"
      />
    </div>

    <div class="app-split">
      <div>
        <AppSection title="Évolution des notes" note="Moyenne mensuelle, sur 20">
          <TrendChart class="app-x pb-7" :data="summary.gradeTrend" />
        </AppSection>
        <AppSection title="Missions par statut" :more="{ label: 'Mes missions', to: '/alternant/missions' }">
          <BarChart
            class="app-x pt-1 pb-8"
            :data="summary.missionsByStatus.map((m) => ({ label: m.label, value: m.count }))"
          />
        </AppSection>
      </div>
      <div>
        <AppSection title="Dernières notes">
          <EmptyState v-if="!summary.recentNotes.length" text="Aucune note pour le moment." icon="book-bookmark" />
          <div v-for="note in summary.recentNotes" :key="note.id" class="app-row justify-between">
            <div class="min-w-0">
              <p class="text-base font-medium">{{ note.course }}</p>
              <p class="text-[15px] text-muted">{{ formatDay(note.sessionDate) }}</p>
            </div>
            <p class="shrink-0 font-display text-lg font-medium">
              {{ note.grade === null ? '-' : `${gradeFormat.format(note.grade)}/20` }}
            </p>
          </div>
        </AppSection>
        <AppSection v-if="summary.upcomingSessions.length > 1" title="Sessions suivantes">
          <div v-for="session in summary.upcomingSessions.slice(1)" :key="session.id" class="app-row">
            <DateTile :date="session.startTime" />
            <div class="min-w-0">
              <p class="text-base font-medium">{{ session.title }}</p>
              <p class="text-[15px] text-muted">
                {{ session.tutor.firstName }} {{ session.tutor.lastName }}, {{ formatHourFr(session.startTime) }}
              </p>
            </div>
          </div>
        </AppSection>
      </div>
    </div>

    <section v-if="summary.newOffers.count" class="on-ink app-ink border-b">
      <div class="app-x flex flex-wrap items-center justify-between gap-4 py-7">
        <h2 class="text-[28px] leading-tight font-medium">
          {{ summary.newOffers.count }} {{ summary.newOffers.count > 1 ? 'nouvelles offres' : 'nouvelle offre' }} cette semaine
        </h2>
        <Button to="/alternant/offres" variant="brand" size="xl" class="px-4 text-[15px]">
          Voir les offres
          <i class="px-ic px-ic--next ml-2 text-xs" aria-hidden="true" />
        </Button>
      </div>
      <div class="app-cells !border-b-0 border-t md:grid-cols-3">
        <NuxtLink
          v-for="offer in summary.newOffers.items"
          :key="offer.id"
          :to="`/alternant/offres/${offer.id}`"
          class="app-x flex flex-col justify-between gap-8 py-6 transition-colors hover:bg-white/5"
        >
          <span class="text-lg leading-snug font-medium">{{ offer.titre }}</span>
          <span class="flex items-end justify-between gap-4 text-[15px] text-muted">
            <span>
              {{ offer.entreprise ?? 'Entreprise non précisée' }}<br>
              {{ [offer.ville, formatDureeMois(offer.dureeMois)].filter(Boolean).join(', ') }}
            </span>
            <i class="px-ic px-ic--next text-sm text-white" aria-hidden="true" />
          </span>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { formatDay, formatHourFr } from '~/shared/utils/dates'
import { formatDureeMois } from '~/shared/utils/offres'

interface Stat {
  key: string
  label: string
  value: string | number
  hint: string | null
}

interface TrendPoint {
  label: string
  value: number | null
}

interface MissionStatus {
  status: string
  label: string
  count: number
}

interface Person {
  firstName: string
  lastName: string
}

interface RecentNote {
  id: string
  grade: number | null
  sessionDate: string
  course: string
}

interface UpcomingSession {
  id: string
  title: string
  startTime: string
  endTime: string
  tutor: Person
}

interface NewOffer {
  id: string
  titre: string
  entreprise: string | null
  ville: string | null
  dureeMois: number | null
}

interface LearnerSummary {
  role: 'Alternant' | 'Stagiaire'
  stats: Stat[]
  avgGrade: number | null
  gradeTrend: TrendPoint[]
  missionsByStatus: MissionStatus[]
  recentNotes: RecentNote[]
  upcomingSessions: UpcomingSession[]
  newOffers: { count: number; items: NewOffer[] }
}

const { data: summary } = await useFetch<LearnerSummary>('/api/dashboard/summary')

const next = computed(() => summary.value?.upcomingSessions[0])
const gradeFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
</script>
