<script setup lang="ts">
import type { FormSubmitEvent } from '~/components/ui/form'
import { formatDayLong } from '~/shared/utils/dates'
import {
  periodCreateSchema,
  type PeriodCreateInput
} from '~/shared/utils/report-periods'

// --- Types ------------------------------------------------------------------
interface PeriodListItem {
  id: string
  label: string
  startDate: string
  endDate: string
  closedAt: string | null
  cardsCount: number
  publishedCount: number
}

// --- Data -------------------------------------------------------------------
const {
  data: periods,
  refresh: refreshPeriods,
  error: periodsError
} = await useFetch<PeriodListItem[]>('/api/report-periods', {
  default: () => []
})

// --- Création d'une période --------------------------------------------------
const createOpen = ref<boolean>(false)
const createPending = ref<boolean>(false)
const createError = ref<string | null>(null)

const createState = reactive<PeriodCreateInput>({
  label: '',
  startDate: '',
  endDate: ''
})

function openCreate(): void {
  createState.label = ''
  createState.startDate = ''
  createState.endDate = ''
  createError.value = null
  createOpen.value = true
}

async function onCreateSubmit(
  event: FormSubmitEvent<PeriodCreateInput>
): Promise<void> {
  createPending.value = true
  createError.value = null
  try {
    await $fetch('/api/report-periods', {
      method: 'POST',
      body: event.data
    })
    createOpen.value = false
    await refreshPeriods()
  } catch (err) {
    createError.value =
      (err as { data?: { message?: string } })?.data?.message ??
      'La création a échoué.'
  } finally {
    createPending.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      title="Bulletins"
      subtitle="Périodes d'évaluation de vos alternants."
    >
      <template #actions>
        <Button @click="openCreate">
          <Icon name="i-pixel-plus-solid" />
          Nouvelle période
        </Button>
      </template>
    </PageHeader>

    <Alert v-if="periodsError" variant="destructive" class="app-alert">
      <AlertTitle>Erreur de chargement</AlertTitle>
      <AlertDescription>{{ periodsError.message }}</AlertDescription>
    </Alert>

    <EmptyState v-if="periods.length === 0" class="border-t-0 border-b" text="Créez une première période d'évaluation.">
      <Button size="xl" class="px-4 text-[15px]" @click="openCreate">Nouvelle période</Button>
    </EmptyState>
    <div v-else class="-mt-px border-b">
      <NuxtLink v-for="period in periods" :key="period.id" :to="`/tuteur/bulletins/${period.id}`" class="app-row flex-wrap">
        <span class="min-w-0 flex-1 basis-64">
          <span class="block truncate text-lg font-medium">{{ period.label }}</span>
          <span class="block text-[15px] text-muted">Du {{ formatDayLong(period.startDate) }} au {{ formatDayLong(period.endDate) }}</span>
        </span>
        <span class="text-[15px] text-muted">
          <b class="font-display text-lg font-medium text-foreground">{{ period.publishedCount }}</b>
          {{ period.publishedCount > 1 ? 'bulletins publiés' : 'bulletin publié' }}
        </span>
        <i class="px-ic px-ic--next text-xs" aria-hidden="true" />
      </NuxtLink>
    </div>

    <Dialog v-model:open="createOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Nouvelle période</DialogTitle>
        </DialogHeader>
        <Form
          :state="createState"
          :schema="periodCreateSchema"
          class="space-y-4"
          @submit="onCreateSubmit"
        >
          <FormField label="Libellé" name="label" required>
            <Input v-model="createState.label" placeholder="Ex. Semestre 1" />
          </FormField>

          <FormField label="Date de début" name="startDate" required>
            <Input v-model="createState.startDate" type="date" />
          </FormField>

          <FormField label="Date de fin" name="endDate" required>
            <Input v-model="createState.endDate" type="date" />
          </FormField>

          <Alert v-if="createError" variant="destructive">
            <AlertTitle class="line-clamp-none">{{ createError }}</AlertTitle>
          </Alert>

          <DialogFooter class="pt-2">
            <Button variant="ghost" @click="createOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="createPending">
              Créer
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  </div>
</template>
