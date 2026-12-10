<script setup lang="ts">
import type { FormSubmitEvent } from '~/components/ui/form'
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

// --- Dates ------------------------------------------------------------------
const dateFormatter = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' })

function formatDate(value: string): string {
  return dateFormatter.format(new Date(value))
}

function formatRange(start: string, end: string): string {
  return `du ${formatDate(start)} au ${formatDate(end)}`
}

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
  <div class="w-full px-6 py-10 space-y-6">
    <PageHeader
      title="Bulletins"
      subtitle="Périodes d'évaluation de vos alternants."
    >
      <template #actions>
        <Button @click="openCreate">
          <Icon name="i-lucide-plus" />
          Nouvelle période
        </Button>
      </template>
    </PageHeader>

    <Alert v-if="periodsError" variant="destructive">
      <AlertTitle>Erreur de chargement</AlertTitle>
      <AlertDescription>{{ periodsError.message }}</AlertDescription>
    </Alert>

    <div
      v-if="periods.length === 0"
      class="rounded-lg border border-dashed border-[var(--ui-border)] text-[var(--ui-text-muted)] text-sm py-12 text-center"
    >
      Aucune période d'évaluation. Créez-en une pour commencer.
    </div>

    <ul v-else class="space-y-3">
      <li v-for="period in periods" :key="period.id">
        <NuxtLink
          :to="`/tuteur/bulletins/${period.id}`"
          class="block rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-5 transition-colors hover:border-[var(--ui-border-accented)]"
        >
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="text-base font-semibold text-[var(--ui-text)] truncate">
                {{ period.label }}
              </p>
              <p class="text-sm text-[var(--ui-text-muted)] mt-1">
                {{ formatRange(period.startDate, period.endDate) }}
              </p>
            </div>
            <Badge variant="brand">
              {{ period.publishedCount }} bulletin(s) publié(s)
            </Badge>
          </div>
        </NuxtLink>
      </li>
    </ul>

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
