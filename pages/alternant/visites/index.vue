<script setup lang="ts">
// --- Types ------------------------------------------------------------------
interface Person {
  id: string
  firstName: string
  lastName: string
}

interface TutorVisit {
  id: string
  tutorId: string
  studentId: string
  scheduledAt: string
  mode: string | null
  location: string | null
  status: string
  summary: string | null
  nextSteps: string | null
  student?: Person
  tutor?: Person
}

// L'API renvoie déjà les seules visites de l'apprenant connecté.
const { data: visitsData } = await useFetch<TutorVisit[]>(
  '/api/tutor-visits',
  { default: () => [] }
)

const visits = computed<TutorVisit[]>(() => visitsData.value ?? [])

</script>

<template>
  <div>
    <PageHeader title="Visites" subtitle="Vos rendez-vous avec votre tuteur et leurs comptes rendus." />

    <EmptyState v-if="visits.length === 0" class="border-t-0 border-b" text="Aucune visite planifiée pour le moment." icon="calender" />
    <VisitRow v-for="visit in visits" :key="visit.id" :visit="visit" :person="visit.tutor" />
  </div>
</template>
