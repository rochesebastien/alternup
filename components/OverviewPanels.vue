<template>
  <!-- Fiche synthétique d'un apprenant : chiffres, fil d'activité, échéances, parcours.
       Commune à la fiche tuteur et à « Mon évolution ». -->
  <div>
    <div class="app-kpis">
      <StatCard
        label="Moyenne générale"
        :value="overview.kpis.avgGrade?.toLocaleString('fr-FR') ?? '-'"
        hint="sur 20"
        highlight
      />
      <StatCard
        label="Taux de présence"
        :value="formatPercent(overview.kpis.attendanceRate)"
        :hint="`${overview.kpis.attendanceRecorded} ${overview.kpis.attendanceRecorded > 1 ? 'sessions pointées' : 'session pointée'}`"
      />
      <StatCard label="Missions" :value="overview.kpis.missionsTotal" :hint="missionsHint" />
      <StatCard
        label="Compétences acquises"
        :value="formatPercent(overview.kpis.competencyRate)"
        :hint="`${overview.kpis.competencyTotal} au référentiel`"
      />
      <StatCard label="Rapports validés" :value="overview.kpis.validatedReports" />
    </div>

    <slot />

    <div class="app-split">
      <AppSection title="Fil d'activité">
        <StudentTimeline :items="overview.timeline" empty-text="Aucun événement enregistré pour le moment." />
      </AppSection>

      <div>
        <AppSection title="À venir">
          <EmptyState v-if="!overview.upcoming.length" text="Aucune échéance planifiée." icon="calender" />
          <component
            :is="item.link ? NuxtLink : 'div'"
            v-for="item in overview.upcoming"
            :key="item.id"
            :to="item.link ?? undefined"
            class="app-row"
          >
            <DateTile :date="item.date" />
            <span class="min-w-0">
              <span class="block text-base font-medium">{{ item.title }}</span>
              <span class="block text-[15px] text-muted">
                {{ [formatHourFr(item.date), item.description].filter(Boolean).join(', ') }}
              </span>
            </span>
          </component>
        </AppSection>

        <!-- Parcours : réponses de l'apprenant au questionnaire de bienvenue -->
        <AppSection v-if="overview.parcours.length" title="Parcours">
          <dl class="app-dl app-x grid grid-cols-2 gap-x-6 gap-y-5 pb-7">
            <div v-for="row in overview.parcours" :key="row.label" class="min-w-0">
              <dt>{{ row.label }}</dt>
              <dd>{{ row.value }}</dd>
            </div>
          </dl>
        </AppSection>

        <AppSection title="Accès rapides">
          <NuxtLink v-for="shortcut in shortcuts" :key="shortcut.to" :to="shortcut.to" class="app-row">
            <Icon :name="shortcut.icon" class="size-[18px] text-muted" />
            <span class="flex-1 text-base font-medium">{{ shortcut.label }}</span>
            <i class="px-ic px-ic--next text-xs" aria-hidden="true" />
          </NuxtLink>
        </AppSection>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import { formatHourFr } from '~/shared/utils/dates'
import type { ProjectStatus } from '~/shared/utils/enums'
import { formatPercent, type StudentOverview } from '~/shared/utils/overview'

const props = defineProps<{ overview: StudentOverview; presencesTo: string }>()

// Les libellés communs s'accordent avec « projet » ; ici on compte des missions.
const MISSION_WORDS: Record<ProjectStatus, [one: string, many: string]> = {
  non_demarre: ['à démarrer', 'à démarrer'],
  en_cours: ['en cours', 'en cours'],
  termine: ['terminée', 'terminées'],
  annule: ['annulée', 'annulées']
}

/** Répartition des missions par statut, statuts vides omis. */
const missionsHint = computed<string>(
  () =>
    props.overview.kpis.missions
      .filter((mission) => mission.count > 0)
      .map((mission) => `${mission.count} ${MISSION_WORDS[mission.status as ProjectStatus][mission.count > 1 ? 1 : 0]}`)
      .join(', ') || 'Aucune mission assignée'
)

const shortcuts = computed(() => {
  const { links } = props.overview
  return [
    { label: "Rapports d'étape", to: links.reports, icon: 'i-pixel-notebook-solid' },
    { label: 'Bulletins', to: links.reportCards, icon: 'i-pixel-graduation-cap-solid' },
    { label: 'Compétences', to: links.competencies, icon: 'i-pixel-trophy-solid' },
    { label: 'Visites', to: links.visits, icon: 'i-pixel-location-pin-solid' },
    { label: 'Présences', to: props.presencesTo, icon: 'i-pixel-check-box-solid' },
    ...(links.conversation ? [{ label: 'Messages', to: links.conversation, icon: 'i-pixel-envelope-solid' }] : [])
  ]
})
</script>
