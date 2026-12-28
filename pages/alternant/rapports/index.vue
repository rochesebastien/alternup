<template>
  <div>
    <PageHeader
      title="Rapports d'étape"
      subtitle="Vos rapports de période et leur suivi."
    >
      <template #actions>
        <Button @click="openCreate">
          <Icon name="i-pixel-plus-solid" />
          Nouveau rapport
        </Button>
      </template>
    </PageHeader>

    <Alert v-if="error" variant="destructive" class="app-alert">
      <AlertTitle>Erreur de chargement</AlertTitle>
      <AlertDescription>{{ error.message }}</AlertDescription>
    </Alert>

    <PageLoader v-if="status === 'pending'" />
    <EmptyState v-else-if="reports.length === 0" class="border-t-0 border-b" text="Vous n'avez pas encore de rapport.">
      <Button size="xl" class="px-4 text-[15px]" @click="openCreate">Créer mon premier rapport</Button>
    </EmptyState>
    <div v-else class="-mt-px border-b">
      <ReportRow v-for="report in reports" :key="report.id" :report="report" :to="`/alternant/rapports/${report.id}`" />
    </div>

    <Dialog v-model:open="formOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Nouveau rapport d'étape</DialogTitle>
        </DialogHeader>
        <Form
          :state="formState"
          :schema="reportCreateSchema"
          class="space-y-4"
          @submit="onCreateSubmit"
        >
          <FormField label="Titre" name="title" required>
            <Input v-model="formState.title" />
          </FormField>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Début de période" name="periodStart" required>
              <Input v-model="formState.periodStart" type="date" />
            </FormField>
            <FormField label="Fin de période" name="periodEnd" required>
              <Input v-model="formState.periodEnd" type="date" />
            </FormField>
          </div>

          <FormField label="Activités réalisées" name="body" required>
            <Textarea v-model="formState.body" :rows="5" />
          </FormField>

          <FormField label="Difficultés rencontrées (optionnel)" name="difficulties">
            <Textarea v-model="formState.difficulties" :rows="3" />
          </FormField>

          <FormField label="Apprentissages (optionnel)" name="learnings">
            <Textarea v-model="formState.learnings" :rows="3" />
          </FormField>

          <Alert v-if="formError" variant="destructive">
            <AlertTitle class="line-clamp-none">{{ formError }}</AlertTitle>
          </Alert>

          <DialogFooter class="pt-2">
            <Button variant="ghost" @click="formOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="formPending">
              Créer
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import {
  reportCreateSchema,
  type ReportCreateInput
} from '~/shared/utils/progress-reports'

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
}

const { data, status, error, refresh } = await useFetch<ProgressReportItem[]>(
  '/api/progress-reports',
  { default: () => [] }
)

const reports = computed<ProgressReportItem[]>(() => data.value ?? [])

const formOpen = ref(false)
const formPending = ref(false)
const formError = ref<string | null>(null)
const formState = reactive<{
  title: string
  periodStart: string
  periodEnd: string
  body: string
  difficulties: string
  learnings: string
}>({
  title: '',
  periodStart: '',
  periodEnd: '',
  body: '',
  difficulties: '',
  learnings: ''
})

function openCreate() {
  formState.title = ''
  formState.periodStart = ''
  formState.periodEnd = ''
  formState.body = ''
  formState.difficulties = ''
  formState.learnings = ''
  formError.value = null
  formOpen.value = true
}

async function onCreateSubmit() {
  formPending.value = true
  formError.value = null
  const body: ReportCreateInput = {
    title: formState.title,
    periodStart: formState.periodStart,
    periodEnd: formState.periodEnd,
    body: formState.body,
    difficulties:
      formState.difficulties.trim() === '' ? null : formState.difficulties,
    learnings: formState.learnings.trim() === '' ? null : formState.learnings
  }
  try {
    await $fetch('/api/progress-reports', { method: 'POST', body })
    formOpen.value = false
    await refresh()
    toast.success('Rapport créé')
  } catch (err: unknown) {
    formError.value = readErrorMessage(err) ?? 'Impossible de créer le rapport.'
  } finally {
    formPending.value = false
  }
}

function readErrorMessage(err: unknown): string | null {
  const e = err as {
    statusMessage?: string
    data?: { statusMessage?: string; issues?: Array<{ message: string }> }
  }
  return (
    e.data?.statusMessage ||
    e.data?.issues?.[0]?.message ||
    e.statusMessage ||
    null
  )
}
</script>
