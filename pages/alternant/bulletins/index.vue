<script setup lang="ts">
import { formatDayLong } from '~/shared/utils/dates'
import type { ReportCardSnapshot } from '~/shared/utils/report-periods'

interface ReportCardItem {
  id: string
  periodId: string
  studentId: string
  generalComment: string | null
  snapshot: ReportCardSnapshot
  publishedAt: string
  createdAt: string
  updatedAt: string
  period: {
    label: string
    startDate: string
    endDate: string
  }
}

const { data: cards, error: cardsError } = await useFetch<ReportCardItem[]>(
  '/api/report-cards',
  { default: () => [] }
)
</script>

<template>
  <div>
    <PageHeader
      title="Bulletins"
      subtitle="Vos bulletins d'évaluation publiés."
    />

    <Alert v-if="cardsError" variant="destructive" class="app-alert">
      <AlertTitle>Erreur de chargement</AlertTitle>
      <AlertDescription>{{ cardsError.message }}</AlertDescription>
    </Alert>

    <EmptyState v-if="cards.length === 0" class="border-t-0 border-b" text="Vous n'avez pas encore de bulletin publié." icon="graduation-cap" />
    <AppSection
      v-for="card in cards"
      :key="card.id"
      :title="card.period.label"
      :description="`Du ${formatDayLong(card.period.startDate)} au ${formatDayLong(card.period.endDate)}`"
    >
      <template #aside>
        <Button :to="`/alternant/bulletins/carte/${card.id}`" class="h-11 px-4 text-[15px]">
          <Icon name="i-pixel-edit-solid" />
          Consulter et signer
        </Button>
      </template>
      <ReportCardView :snapshot="card.snapshot" :general-comment="card.generalComment" />
    </AppSection>
  </div>
</template>
