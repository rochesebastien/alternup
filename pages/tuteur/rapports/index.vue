<template>
  <div>
    <PageHeader
      title="Rapports d'étape"
      subtitle="Rapports de vos alternants à suivre."
    >
      <template v-if="toReviewCount > 0" #aside>
        <p class="text-lg leading-snug font-medium">
          {{ toReviewCount }} {{ toReviewCount > 1 ? 'rapports attendent' : 'rapport attend' }} votre relecture.
        </p>
      </template>
    </PageHeader>

    <Alert v-if="error" variant="destructive" class="app-alert">
      <AlertTitle>Erreur de chargement</AlertTitle>
      <AlertDescription>{{ error.message }}</AlertDescription>
    </Alert>

    <PageLoader v-if="status === 'pending'" />
    <EmptyState
      v-else-if="reports.length === 0"
      class="border-t-0 border-b"
      :text="focusName ? `Aucun rapport de ${focusName} pour le moment.` : 'Aucun rapport à suivre pour le moment.'"
    />
    <div v-else class="-mt-px border-b">
      <ReportRow v-for="report in reports" :key="report.id" :report="report" :to="`/tuteur/rapports/${report.id}`" />
    </div>
  </div>
</template>

<script setup lang="ts">
interface StudentRef {
  id: string
  firstName: string
  lastName: string
  email: string
}

interface ProgressReportItem {
  id: string
  studentId: string
  tutorId: string
  periodStart: string
  periodEnd: string
  title: string
  body: string
  difficulties: string | null
  learnings: string | null
  status: string
  tutorFeedback: string | null
  submittedAt: string | null
  reviewedAt: string | null
  createdAt: string
  updatedAt: string
  student?: StudentRef
}

const { data, status, error } = await useFetch<ProgressReportItem[]>(
  '/api/progress-reports',
  { default: () => [] }
)

// Apprenant suivi (sélecteur de la barre de navigation) : la liste se
// restreint à ses rapports. Sans sélection, `filterByFocus` ne filtre rien.
const { focusName, filterByFocus } = useLearnerFocus()

const reports = computed<ProgressReportItem[]>(() =>
  filterByFocus(data.value ?? [], (r) => r.studentId)
)
const toReviewCount = computed<number>(
  () => reports.value.filter((r) => r.status === 'soumis').length
)

</script>
