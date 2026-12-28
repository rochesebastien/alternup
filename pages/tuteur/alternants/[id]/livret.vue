<script setup lang="ts">
import { formatDayLong } from '~/shared/utils/dates'
import type { StudentLivret } from '~/shared/utils/livret'
import { visitModeLabel } from '~/shared/utils/tutor-visits'

// Livret d'alternance imprimable : la sortie « officielle » attendue par les
// écoles et les OPCO. Export PDF via l'impression du navigateur (aucune lib).
// Littéral de chaîne pour le rôle (pas de valeur d'enum Prisma côté composant,
// cf. taches/lecons.md n°6) — même convention que la fiche 360°.
const route = useRoute()

const { data: livret, status, error } = await useFetch<StudentLivret>(
  () => `/api/users/${route.params.id}/livret`
)

const studentName = computed<string>(() =>
  livret.value ? `${livret.value.student.firstName} ${livret.value.student.lastName}` : ''
)

const tutorName = computed<string>(() =>
  livret.value ? `${livret.value.tutor.firstName} ${livret.value.tutor.lastName}` : ''
)

/* --- Dates --- */
function formatDate(value: string | null): string {
  return value ? formatDayLong(value) : '-'
}

const identity = computed(() => {
  if (!livret.value) return []
  const { student, generatedAt } = livret.value
  return [
    ['Alternant', studentName.value],
    ['Statut', student.role],
    ['Courriel', student.email],
    ['Tuteur', tutorName.value],
    ['Suivi depuis', formatDate(student.addedAt)],
    ['Édité le', formatDate(generatedAt)]
  ] as const
})

function reportParts(report: StudentLivret['reports'][number]) {
  return [
    { title: 'Activités réalisées', text: report.body },
    { title: 'Difficultés rencontrées', text: report.difficulties },
    { title: 'Apprentissages', text: report.learnings },
    { title: 'Retour du tuteur', text: report.tutorFeedback }
  ].filter((part) => part.text)
}

/* --- Export PDF --- */
function onPrint(): void {
  if (import.meta.client) window.print()
}
</script>

<template>
  <div>
    <PageHeader
      :title="livret ? `Livret de ${studentName}` : 'Livret'"
      subtitle="Bulletins, rapports validés, compétences, visites et assiduité."
      :parent="{ label: studentName || 'Fiche', to: `/tuteur/alternants/${route.params.id}` }"
    >
      <template #lead>
        <!-- En-tête imprimé -->
        <p class="print-only text-lg font-extrabold tracking-tight">alternup</p>
      </template>
      <template v-if="livret" #actions>
        <Button @click="onPrint">
          <Icon name="i-pixel-print-solid" />
          Exporter en PDF
        </Button>
      </template>
    </PageHeader>

    <PageLoader v-if="status === 'pending'" />
    <Alert v-else-if="error" variant="destructive" class="app-alert">
      <AlertTitle>Livret indisponible</AlertTitle>
      <AlertDescription>
        Cette personne n'existe pas ou n'est pas sous votre responsabilité.
      </AlertDescription>
    </Alert>

    <template v-else-if="livret">
      <!-- 1. Identité -->
      <AppSection title="Identité" class="print-avoid-break">
        <dl class="app-dl app-x grid grid-cols-2 gap-x-6 gap-y-5 pb-7 sm:grid-cols-3 xl:grid-cols-6 print:grid-cols-3">
          <div v-for="[label, value] in identity" :key="label" class="min-w-0">
            <dt>{{ label }}</dt>
            <dd class="break-words">{{ value }}</dd>
          </div>
        </dl>
      </AppSection>

      <!-- 2. Bilan d'assiduité -->
      <AppSection title="Bilan d'assiduité" class="print-avoid-break">
        <EmptyState v-if="livret.attendance.total === 0" text="Aucune session pointée." icon="calender" />
        <div v-else class="app-kpis border-t border-b-0">
          <StatCard label="Sessions" :value="livret.attendance.total" />
          <StatCard label="Présences" :value="livret.attendance.present" />
          <StatCard label="Absences" :value="livret.attendance.absent" />
          <StatCard label="Retards" :value="livret.attendance.retard" />
          <StatCard
            label="Taux de présence"
            :value="livret.attendance.rate !== null ? `${livret.attendance.rate} %` : '-'"
          />
        </div>
      </AppSection>

      <!-- 3. Carte de compétences -->
      <AppSection
        title="Compétences"
        :note="livret.competencies.overall !== null ? `${livret.competencies.overall} % de progression globale` : undefined"
      >
        <EmptyState v-if="!livret.competencies.domains.length" text="Aucun référentiel de compétences défini." icon="trophy" />
        <section v-for="domain in livret.competencies.domains" :key="domain.id" class="border-t print-avoid-break">
          <h3 class="app-x flex justify-between gap-4 bg-muted py-3 text-base font-medium">
            {{ domain.label }}
            <span class="text-muted">{{ domain.progress !== null ? `${domain.progress} %` : 'Non évalué' }}</span>
          </h3>
          <ul>
            <li v-for="competency in domain.competencies" :key="competency.id" class="app-row">
              <span class="min-w-0 flex-1">
                <span class="block text-base">{{ competency.label }}</span>
                <span v-if="competency.comment" class="block text-[15px] text-muted">{{ competency.comment }}</span>
              </span>
              <CompetencyLevelBadge :level="competency.level" class="shrink-0" />
            </li>
          </ul>
        </section>
      </AppSection>

      <!-- 4. Bulletins publiés -->
      <EmptyState v-if="!livret.reportCards.length" class="border-t-0 border-b" text="Aucun bulletin publié." icon="graduation-cap" />
      <article v-for="card in livret.reportCards" :key="card.id" class="print-page-break">
        <header class="app-x border-b bg-muted py-6">
          <h2 class="text-2xl font-medium">Bulletin {{ card.periodLabel }}</h2>
          <p class="mt-1 text-[15px] text-muted">
            Du {{ formatDate(card.periodStart) }} au {{ formatDate(card.periodEnd) }}, publié le {{ formatDate(card.publishedAt) }}
          </p>
        </header>
        <ReportCardDocument :snapshot="card.snapshot" :general-comment="card.generalComment" />
        <DocumentSignatures :block="card.signatures" readonly />
      </article>

      <!-- 5. Rapports d'étape validés -->
      <EmptyState v-if="!livret.reports.length" class="border-t-0 border-b" text="Aucun rapport d'étape validé." icon="notebook" />
      <article v-for="report in livret.reports" :key="report.id" class="print-page-break">
        <header class="app-x border-b bg-muted py-6">
          <h2 class="text-2xl font-medium">{{ report.title }}</h2>
          <p class="mt-1 text-[15px] text-muted">
            Rapport du {{ formatDate(report.periodStart) }} au {{ formatDate(report.periodEnd) }}, validé le {{ formatDate(report.reviewedAt) }}
          </p>
        </header>
        <div class="app-x max-w-[760px] space-y-6 py-7">
          <section v-for="part in reportParts(report)" :key="part.title" class="print-avoid-break">
            <h3 class="text-lg font-medium">{{ part.title }}</h3>
            <p class="mt-1.5 text-base whitespace-pre-line">{{ part.text }}</p>
          </section>
        </div>
        <DocumentSignatures :block="report.signatures" readonly class="border-t" />
      </article>

      <!-- 6. Visites réalisées -->
      <AppSection title="Visites réalisées">
        <EmptyState v-if="!livret.visits.length" text="Aucune visite réalisée." icon="location-pin" />
        <div v-for="visit in livret.visits" :key="visit.id" class="app-row !items-start print-avoid-break">
          <DateTile :date="visit.scheduledAt" />
          <div class="min-w-0">
            <p class="text-base font-medium">{{ [visitModeLabel(visit.mode), visit.location].filter(Boolean).join(', ') }}</p>
            <p v-if="visit.summary" class="mt-1 text-base whitespace-pre-line">{{ visit.summary }}</p>
            <p v-if="visit.nextSteps" class="mt-1 text-[15px] whitespace-pre-line text-muted">Prochaines étapes : {{ visit.nextSteps }}</p>
          </div>
        </div>
      </AppSection>

      <p class="print-only pt-6 text-xs text-muted">
        Livret généré par Alternup le {{ formatDate(livret.generatedAt) }}. Les
        signatures reproduites sont horodatées et conservées en base.
      </p>
    </template>
  </div>
</template>
