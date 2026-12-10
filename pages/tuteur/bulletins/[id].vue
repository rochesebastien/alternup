<script setup lang="ts">
import type { ReportCardSnapshot } from '~/shared/utils/report-periods'
import { signedCount, type SignatureBlock } from '~/shared/utils/signatures'

const route = useRoute()
const periodId = computed<string>(() => String(route.params.id))

// --- Types ------------------------------------------------------------------
interface Learner {
  id: string
  firstName: string
  lastName: string
}

interface Period {
  id: string
  tutorId: string
  label: string
  startDate: string
  endDate: string
  closedAt: string | null
  createdAt: string
}

interface Card {
  id: string
  periodId: string
  studentId: string
  generalComment: string | null
  snapshot: ReportCardSnapshot
  publishedAt: string
  createdAt: string
  updatedAt: string
  student: Learner
  signatures: SignatureBlock
}

interface PeriodDetail {
  period: Period
  cards: Card[]
  learners: Learner[]
}

// --- Data -------------------------------------------------------------------
const { data, status, error, refresh } = await useFetch<PeriodDetail>(
  () => `/api/report-periods/${periodId.value}`
)

const learners = computed<Learner[]>(() => data.value?.learners ?? [])
const cards = computed<Card[]>(() => data.value?.cards ?? [])

function cardFor(studentId: string): Card | undefined {
  return cards.value.find((c: Card) => c.studentId === studentId)
}

function fullName(person: Learner): string {
  return `${person.firstName} ${person.lastName}`
}

/** « 2/2 signatures » — état de signature du bulletin d'un alternant. */
function signatureSummary(card: Card): string {
  return `${signedCount(card.signatures.parties)}/${card.signatures.parties.length} signatures`
}

// --- Dates ------------------------------------------------------------------
const dateFormatter = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' })

function formatDate(value: string): string {
  return dateFormatter.format(new Date(value))
}

const periodRange = computed<string>(() => {
  if (!data.value) return ''
  return `du ${formatDate(data.value.period.startDate)} au ${formatDate(data.value.period.endDate)}`
})

// --- Publication ------------------------------------------------------------
const publishOpen = ref<boolean>(false)
const publishPending = ref<boolean>(false)
const publishError = ref<string | null>(null)
const publishComment = ref<string>('')
const publishTarget = ref<Learner | null>(null)

function openPublish(learner: Learner): void {
  publishTarget.value = learner
  publishComment.value = cardFor(learner.id)?.generalComment ?? ''
  publishError.value = null
  publishOpen.value = true
}

async function onPublishSubmit(): Promise<void> {
  if (!publishTarget.value) return
  publishPending.value = true
  publishError.value = null
  try {
    await $fetch(`/api/report-periods/${periodId.value}/publish`, {
      method: 'POST',
      body: {
        studentId: publishTarget.value.id,
        generalComment: publishComment.value.trim() || null
      }
    })
    publishOpen.value = false
    await refresh()
  } catch (err) {
    publishError.value =
      (err as { data?: { message?: string } })?.data?.message ??
      'La publication a échoué.'
  } finally {
    publishPending.value = false
  }
}
</script>

<template>
  <div class="w-full px-6 py-10 space-y-6">
    <Button variant="link" to="/tuteur/bulletins">
      <Icon name="i-lucide-arrow-left" />
      Retour aux périodes
    </Button>

    <Alert v-if="error" variant="destructive">
      <AlertTitle>Erreur de chargement</AlertTitle>
      <AlertDescription>{{ error.message }}</AlertDescription>
    </Alert>

    <div v-if="status === 'pending'" class="flex justify-center py-12">
      <Icon
        name="i-lucide-loader-2"
        class="animate-spin h-6 w-6 text-[var(--ui-text-dimmed)]"
      />
    </div>

    <template v-else-if="data">
      <PageHeader :title="data.period.label" :subtitle="periodRange" />

      <div
        v-if="learners.length === 0"
        class="rounded-lg border border-dashed border-[var(--ui-border)] text-[var(--ui-text-muted)] text-sm py-12 text-center"
      >
        Aucun alternant sous votre responsabilité.
      </div>

      <div v-else class="space-y-4">
        <div
          v-for="learner in learners"
          :key="learner.id"
          class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-5 space-y-4"
        >
          <div class="flex items-start justify-between gap-4">
            <div class="min-w-0">
              <p class="text-base font-semibold text-[var(--ui-text)]">
                {{ fullName(learner) }}
              </p>
              <p class="text-sm text-[var(--ui-text-muted)] mt-1">
                <template v-if="cardFor(learner.id)">
                  Bulletin publié le
                  {{ formatDate(cardFor(learner.id)!.publishedAt) }}
                </template>
                <template v-else>Pas encore de bulletin</template>
              </p>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <Badge
                v-if="cardFor(learner.id)"
                :variant="
                  signedCount(cardFor(learner.id)!.signatures.parties) === 2
                    ? 'success'
                    : 'secondary'
                "
              >
                {{ signatureSummary(cardFor(learner.id)!) }}
              </Badge>
              <Button
                v-if="cardFor(learner.id)"
                variant="ghost"
                :to="`/tuteur/bulletins/carte/${cardFor(learner.id)!.id}`"
              >
                <Icon name="i-lucide-file-text" />
                Ouvrir
              </Button>
              <Button
                :variant="cardFor(learner.id) ? 'outline' : 'default'"
                @click="openPublish(learner)"
              >
                {{ cardFor(learner.id) ? 'Republier' : 'Publier' }}
              </Button>
            </div>
          </div>

          <ReportCardView
            v-if="cardFor(learner.id)"
            :snapshot="cardFor(learner.id)!.snapshot"
            :general-comment="cardFor(learner.id)!.generalComment"
          />
        </div>
      </div>
    </template>

    <Dialog v-model:open="publishOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>
            {{
              publishTarget
                ? `Publier le bulletin de ${fullName(publishTarget)}`
                : 'Publier le bulletin'
            }}
          </DialogTitle>
        </DialogHeader>
        <form class="space-y-4" @submit.prevent="onPublishSubmit">
          <FormField label="Appréciation générale (optionnelle)" name="generalComment">
            <Textarea
              v-model="publishComment"
              :rows="5"
              placeholder="Commentaire visible par l'alternant…"
            />
          </FormField>

          <Alert v-if="publishError" variant="destructive">
            <AlertTitle class="line-clamp-none">{{ publishError }}</AlertTitle>
          </Alert>

          <DialogFooter class="pt-2">
            <Button variant="ghost" @click="publishOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="publishPending">
              Publier
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  </div>
</template>
