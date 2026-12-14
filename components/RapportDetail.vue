<template>
  <div class="w-full px-6 py-10 space-y-6">
    <Button variant="link" :to="`${space}/rapports`">
      <Icon name="i-lucide-arrow-left" />
      Retour aux rapports
    </Button>

    <div v-if="status === 'pending'" class="flex justify-center py-12">
      <Icon name="i-lucide-loader-2" class="animate-spin h-6 w-6 text-[var(--ui-text-dimmed)]" />
    </div>

    <Alert v-else-if="error" variant="destructive">
      <AlertTitle>Erreur</AlertTitle>
      <AlertDescription>{{ error.message }}</AlertDescription>
    </Alert>

    <template v-else-if="report">
      <PageHeader :title="report.title" :subtitle="formatRange(report.periodStart, report.periodEnd)">
        <template #actions>
          <div class="flex items-center gap-2">
            <ReportStatusBadge :status="report.status" />
            <template v-if="canAuthorEdit">
              <Button variant="outline" @click="openEdit">
                <Icon name="i-lucide-pencil" />
                Modifier
              </Button>
              <Button :loading="submitPending" @click="onSubmit">
                <Icon name="i-lucide-send" />
                Soumettre
              </Button>
            </template>
          </div>
        </template>
      </PageHeader>

      <div class="flex flex-wrap gap-x-8 gap-y-2 text-sm">
        <div>
          <p class="text-xs text-[var(--ui-text-dimmed)] font-pixel uppercase tracking-[0.04em]">Alternant</p>
          <p class="text-[var(--ui-text-toned)] mt-0.5">
            {{ report.student.firstName }} {{ report.student.lastName }}
          </p>
        </div>
        <div v-if="report.tutor">
          <p class="text-xs text-[var(--ui-text-dimmed)] font-pixel uppercase tracking-[0.04em]">Tuteur</p>
          <p class="text-[var(--ui-text-toned)] mt-0.5">
            {{ report.tutor.firstName }} {{ report.tutor.lastName }}
          </p>
        </div>
      </div>

      <div class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-5 space-y-5">
        <section>
          <p class="text-xs text-[var(--ui-text-dimmed)] font-pixel uppercase tracking-[0.04em] mb-2">Activités réalisées</p>
          <p class="text-sm text-[var(--ui-text-toned)] whitespace-pre-line">{{ report.body }}</p>
        </section>

        <section v-if="report.difficulties">
          <p class="text-xs text-[var(--ui-text-dimmed)] font-pixel uppercase tracking-[0.04em] mb-2">Difficultés rencontrées</p>
          <p class="text-sm text-[var(--ui-text-toned)] whitespace-pre-line">{{ report.difficulties }}</p>
        </section>

        <section v-if="report.learnings">
          <p class="text-xs text-[var(--ui-text-dimmed)] font-pixel uppercase tracking-[0.04em] mb-2">Apprentissages</p>
          <p class="text-sm text-[var(--ui-text-toned)] whitespace-pre-line">{{ report.learnings }}</p>
        </section>
      </div>

      <div
        v-if="report.tutorFeedback"
        class="rounded-lg bg-[var(--ui-bg-muted)] p-5"
      >
        <p class="text-xs text-[var(--ui-text-dimmed)] font-pixel uppercase tracking-[0.04em] mb-2">Retour du tuteur</p>
        <p class="text-sm text-[var(--ui-text-toned)] whitespace-pre-line">{{ report.tutorFeedback }}</p>
      </div>

      <!-- Encart de revue (tuteur destinataire, statut soumis) -->
      <div
        v-if="canReview"
        class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-5 space-y-4"
      >
        <p class="text-base font-semibold text-[var(--ui-text)]">Revue du rapport</p>
        <FormField label="Commentaire (optionnel)">
          <Textarea v-model="feedback" :rows="4" class="min-h-24" placeholder="Votre retour à l'alternant…" />
        </FormField>

        <Alert v-if="reviewError" variant="destructive">
          <AlertTitle class="line-clamp-none">{{ reviewError }}</AlertTitle>
        </Alert>

        <div class="flex flex-wrap justify-end gap-2">
          <Button
            variant="outline"
            :loading="reviewPending && pendingDecision === 'a_revoir'"
            @click="onReview('a_revoir')"
          >
            <Icon name="i-lucide-rotate-ccw" />
            Demander une révision
          </Button>
          <Button
            :loading="reviewPending && pendingDecision === 'valide'"
            @click="onReview('valide')"
          >
            <Icon name="i-lucide-check" />
            Valider
          </Button>
        </div>
      </div>

      <DocumentSignatures
        :block="report.signatures"
        :current-user-id="user?.id ?? null"
        :pending="signPending"
        :error-message="signError"
        @sign="onSign"
      />
    </template>

    <!-- Modale d'édition (auteur). Les `min-h-*` des Textarea reprennent la
         hauteur que donnait `rows` : le composant se dimensionne sur son contenu
         (`field-sizing-content`) et ignore donc cet attribut. -->
    <Dialog v-model:open="editOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Modifier le rapport</DialogTitle>
        </DialogHeader>

        <Form
          :state="editState"
          :schema="reportCreateSchema"
          class="space-y-4"
          @submit="onEditSubmit"
        >
          <FormField label="Titre" name="title" required>
            <Input v-model="editState.title" />
          </FormField>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Début de période" name="periodStart" required>
              <Input v-model="editState.periodStart" type="date" />
            </FormField>
            <FormField label="Fin de période" name="periodEnd" required>
              <Input v-model="editState.periodEnd" type="date" />
            </FormField>
          </div>

          <FormField label="Activités réalisées" name="body" required>
            <Textarea v-model="editState.body" :rows="5" class="min-h-28" />
          </FormField>

          <FormField label="Difficultés rencontrées (optionnel)" name="difficulties">
            <Textarea v-model="editState.difficulties" :rows="3" class="min-h-20" />
          </FormField>

          <FormField label="Apprentissages (optionnel)" name="learnings">
            <Textarea v-model="editState.learnings" :rows="3" class="min-h-20" />
          </FormField>

          <Alert v-if="editError" variant="destructive">
            <AlertTitle class="line-clamp-none">{{ editError }}</AlertTitle>
          </Alert>

          <DialogFooter class="pt-2">
            <Button variant="ghost" @click="editOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="editPending">
              Enregistrer
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Role } from '~/shared/utils/enums'
import { spacePrefixOf } from '~/shared/utils/auth-redirect'
import {
  reportCreateSchema,
  type ReportCreateInput,
  type ReportReviewInput
} from '~/shared/utils/progress-reports'
import type { SignatureBlock } from '~/shared/utils/signatures'

/**
 * Détail d'un rapport d'étape, partagé par /tuteur/rapports/[id] et
 * /alternant/rapports/[id] : le gros du rendu est commun, les capacités
 * (édition par l'auteur, revue par le tuteur destinataire) sont des contrôles
 * d'identité — pas des branches de navigation par rôle.
 */

interface PersonRef {
  id: string
  firstName: string
  lastName: string
  email?: string
}

interface ProgressReportDetail {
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
  student: PersonRef
  tutor: PersonRef | null
  signatures: SignatureBlock
}

const route = useRoute()
const { user } = useUserSession()
const space = computed<string>(() => spacePrefixOf(route.path) ?? '/alternant')

const {
  data: report,
  status,
  error,
  refresh
} = await useFetch<ProgressReportDetail>(
  () => `/api/progress-reports/${route.params.id}`
)

const isAuthor = computed<boolean>(
  () => !!report.value && user.value?.id === report.value.studentId
)
const canAuthorEdit = computed<boolean>(
  () =>
    isAuthor.value &&
    !!report.value &&
    ['brouillon', 'a_revoir'].includes(report.value.status)
)
const canReview = computed<boolean>(
  () =>
    !!report.value &&
    user.value?.role === Role.Tutor &&
    user.value?.id === report.value.tutorId &&
    report.value.status === 'soumis'
)

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
})

function formatDate(value: string): string {
  return dateFormatter.format(new Date(value))
}

function formatRange(startVal: string, endVal: string): string {
  return `du ${formatDate(startVal)} au ${formatDate(endVal)}`
}

/* --- Soumission (auteur) --- */
const submitPending = ref(false)

async function onSubmit() {
  if (!report.value) return
  submitPending.value = true
  try {
    await $fetch(`/api/progress-reports/${report.value.id}/submit`, {
      method: 'POST'
    })
    await refresh()
    toast.success('Rapport soumis')
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? 'Impossible de soumettre le rapport.')
  } finally {
    submitPending.value = false
  }
}

/* --- Revue (tuteur) --- */
const feedback = ref('')
const reviewPending = ref(false)
const reviewError = ref<string | null>(null)
const pendingDecision = ref<'valide' | 'a_revoir' | null>(null)

async function onReview(decision: 'valide' | 'a_revoir') {
  if (!report.value) return
  reviewPending.value = true
  reviewError.value = null
  pendingDecision.value = decision
  const body: ReportReviewInput = {
    decision,
    feedback: feedback.value.trim() === '' ? null : feedback.value
  }
  try {
    await $fetch(`/api/progress-reports/${report.value.id}/review`, {
      method: 'POST',
      body
    })
    await refresh()
    toast.success(decision === 'valide' ? 'Rapport validé' : 'Révision demandée')
  } catch (err: unknown) {
    reviewError.value = readErrorMessage(err) ?? 'Impossible d\'enregistrer la revue.'
  } finally {
    reviewPending.value = false
    pendingDecision.value = null
  }
}

/* --- Signature (tuteur ET alternant, une fois le rapport validé) --- */
const signPending = ref(false)
const signError = ref<string | null>(null)

async function onSign() {
  if (!report.value) return
  signPending.value = true
  signError.value = null
  try {
    await $fetch(`/api/progress-reports/${report.value.id}/sign`, { method: 'POST' })
    await refresh()
    toast.success('Rapport signé')
  } catch (err: unknown) {
    signError.value = readErrorMessage(err) ?? 'La signature a échoué.'
  } finally {
    signPending.value = false
  }
}

/* --- Édition (auteur) --- */
const editOpen = ref(false)
const editPending = ref(false)
const editError = ref<string | null>(null)
const editState = reactive<{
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

function toDateInput(value: string): string {
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10)
}

function openEdit() {
  if (!report.value) return
  editState.title = report.value.title
  editState.periodStart = toDateInput(report.value.periodStart)
  editState.periodEnd = toDateInput(report.value.periodEnd)
  editState.body = report.value.body
  editState.difficulties = report.value.difficulties ?? ''
  editState.learnings = report.value.learnings ?? ''
  editError.value = null
  editOpen.value = true
}

async function onEditSubmit() {
  if (!report.value) return
  editPending.value = true
  editError.value = null
  const body: ReportCreateInput = {
    title: editState.title,
    periodStart: editState.periodStart,
    periodEnd: editState.periodEnd,
    body: editState.body,
    difficulties:
      editState.difficulties.trim() === '' ? null : editState.difficulties,
    learnings: editState.learnings.trim() === '' ? null : editState.learnings
  }
  try {
    await $fetch(`/api/progress-reports/${report.value.id}`, {
      method: 'PUT',
      body
    })
    editOpen.value = false
    await refresh()
    toast.success('Rapport mis à jour')
  } catch (err: unknown) {
    editError.value = readErrorMessage(err) ?? 'Impossible de mettre à jour le rapport.'
  } finally {
    editPending.value = false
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
