<template>
  <div v-if="summary">
    <PageHeader title="Tableau de bord" subtitle="Vue d'ensemble de vos alternants et stagiaires.">
      <template #aside>
        <p class="text-lg leading-snug font-medium text-pretty">{{ todo }}</p>
      </template>
      <template #actions>
        <Button :to="action.to">
          {{ action.label }}
          <i class="px-ic px-ic--next ml-2 text-xs" aria-hidden="true" />
        </Button>
      </template>
    </PageHeader>

    <div class="app-kpis">
      <StatCard
        v-for="stat in summary.stats"
        :key="stat.key"
        :label="stat.label"
        :value="stat.value"
        :hint="stat.hint"
        :highlight="stat.key === 'reports' && reports > 0"
      />
    </div>

    <div class="app-split">
      <AppSection title="Alternants à suivre" :more="{ label: 'Tous les alternants', to: '/tuteur/alternants' }">
        <EmptyState v-if="!atRisk.length" text="Aucun signal de décrochage dans votre réseau." icon="check-box" />
        <NuxtLink
          v-for="entry in atRisk"
          :key="entry.student.id"
          :to="`/tuteur/alternants/${entry.student.id}`"
          class="app-row"
        >
          <UserAvatar :person="entry.student" />
          <span class="min-w-0 flex-1">
            <span class="block text-base font-medium">{{ entry.student.firstName }} {{ entry.student.lastName }}</span>
            <span class="line-clamp-2 text-[15px] text-muted">{{ entry.reasons.join(' ') }}</span>
          </span>
          <RiskBadge :level="entry.level" :score="entry.score" />
          <i class="px-ic px-ic--next text-xs max-sm:hidden" aria-hidden="true" />
        </NuxtLink>
      </AppSection>

      <AppSection title="Prochaines sessions">
        <EmptyState v-if="!summary.upcomingSessions.length" text="Aucune session planifiée." icon="calender">
          <Button variant="outline" to="/tuteur/calendar">Ouvrir le calendrier</Button>
        </EmptyState>
        <div v-for="session in summary.upcomingSessions" :key="session.id" class="app-row">
          <DateTile :date="session.startTime" />
          <div class="min-w-0">
            <p class="text-base font-medium">{{ session.title }}</p>
            <p class="text-[15px] text-muted">
              <template v-if="session.student">{{ session.student.firstName }} {{ session.student.lastName }}, </template>{{ formatHourFr(session.startTime) }}
            </p>
          </div>
        </div>
      </AppSection>
    </div>

    <div class="app-split">
      <AppSection title="Évolution des notes" note="Moyenne mensuelle, sur 20">
        <TrendChart class="app-x pb-7" :data="summary.gradeTrend" />
      </AppSection>
      <AppSection title="Missions par statut">
        <BarChart
          class="app-x pt-1 pb-8"
          :data="summary.missionsByStatus.map((m) => ({ label: m.label, value: m.count }))"
        />
      </AppSection>
    </div>

    <AppSection title="Derniers retours">
      <UpdateTimeline
        :items="summary.recentUpdates.map((u) => ({
          ...u,
          context: u.author.role === 'Tutor' ? `${u.project}, pour ${u.student.firstName} ${u.student.lastName}` : u.project
        }))"
        empty-text="Aucun retour de mission récent."
      />
    </AppSection>
  </div>
</template>

<script setup lang="ts">
import { formatHourFr } from '~/shared/utils/dates'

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

interface RecentUpdate {
  id: string
  body: string
  status: string | null
  createdAt: string
  author: {
    firstName: string
    lastName: string
    role: string
  }
  project: string
  student: Person
}

interface UpcomingSession {
  id: string
  title: string
  startTime: string
  student: Person | null
}

interface TutorSummary {
  role: 'Tutor'
  stats: Stat[]
  avgGrade: number | null
  gradeTrend: TrendPoint[]
  missionsByStatus: MissionStatus[]
  recentUpdates: RecentUpdate[]
  upcomingSessions: UpcomingSession[]
}

interface RiskEntry {
  student: { id: string; firstName: string; lastName: string }
  score: number
  level: 'ok' | 'vigilance' | 'alerte'
  reasons: string[]
}

const { data: summary } = await useFetch<TutorSummary>('/api/dashboard/summary')

// Alertes de décrochage — réservé au tuteur.
const { data: riskEntries } = await useFetch<RiskEntry[]>('/api/dashboard/risk', {
  default: () => [],
})

const atRisk = computed<RiskEntry[]>(() =>
  (riskEntries.value ?? []).filter((entry) => entry.level !== 'ok'),
)

const reports = computed(() => Number(summary.value?.stats.find((s) => s.key === 'reports')?.value ?? 0))

// Ce qui demande une action, puis le bouton qui y mène : d'abord les rapports, puis
// les alternants signalés.
const todo = computed(() => {
  const parts = [
    atRisk.value.length && `${atRisk.value.length}\u00a0${atRisk.value.length > 1 ? 'alternants' : 'alternant'} à suivre de près`,
    reports.value && `${reports.value}\u00a0${reports.value > 1 ? 'rapports' : 'rapport'} à relire`
  ].filter(Boolean)
  return parts.length ? `${parts.join(', ')}.`.replace(/^./, (c) => c.toUpperCase()) : 'Vous êtes à jour.'
})
const action = computed(() =>
  reports.value
    ? { label: 'Relire les rapports', to: '/tuteur/rapports' }
    : atRisk.value.length
      ? { label: 'Voir les alternants', to: '/tuteur/alternants' }
      : { label: 'Ouvrir le calendrier', to: '/tuteur/calendar' }
)
</script>
