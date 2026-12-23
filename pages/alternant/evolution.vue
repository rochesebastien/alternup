<template>
  <div>
    <PageHeader
      title="Mon évolution"
      :subtitle="overview?.student.addedAt
        ? `Votre tuteur vous suit depuis le ${formatDayLong(overview.student.addedAt)}.`
        : 'Vos notes, missions, compétences et rapports réunis.'"
    />
    <PageLoader v-if="status === 'pending'" />
    <Alert v-else-if="error" variant="destructive" class="app-alert">
      <AlertTitle>{{ error.statusMessage ?? 'Chargement impossible' }}</AlertTitle>
      <AlertDescription>
        Votre synthèse d'évolution n'a pas pu être chargée. Réessayez plus tard.
      </AlertDescription>
    </Alert>
    <OverviewPanels v-else-if="overview" :overview="overview" presences-to="/alternant/presences" />
  </div>
</template>

<script setup lang="ts">
import { formatDayLong } from '~/shared/utils/dates'
import type { StudentOverview } from '~/shared/utils/overview'

// « Mon évolution » réutilise la fiche synthétique servie au tuteur :
// /api/users/[id]/overview autorise déjà l'apprenant à consulter sa propre
// fiche (assertCanViewStudent) et préfixe les liens selon l'espace (/alternant).
const { user } = useUserSession()

const { data: overview, error, status } = await useFetch<StudentOverview>(
  () => `/api/users/${user.value?.id}/overview`,
  { immediate: !!user.value?.id }
)
</script>
