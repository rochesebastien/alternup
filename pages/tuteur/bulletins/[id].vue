<script setup lang="ts">
import { formatDayLong } from '~/shared/utils/dates'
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

const rows = computed(() => learners.value.map((learner) => ({ learner, card: cardFor(learner.id) })))

function fullName(person: Learner): string {
  return `${person.firstName} ${person.lastName}`
}

/** « 2/2 signatures » — état de signature du bulletin d'un alternant. */
function signatureSummary(card: Card): string {
  return `${signedCount(card.signatures.parties)}/${card.signatures.parties.length} signatures`
}

// --- Dates ------------------------------------------------------------------
const periodRange = computed<string>(() => {
  if (!data.value) return ''
  return `Du ${formatDayLong(data.value.period.startDate)} au ${formatDayLong(data.value.period.endDate)}`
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
  <div>
    <PageHeader
      :title="data?.period.label ?? 'Période'"
      :subtitle="data ? periodRange : undefined"
      :parent="{ label: 'Bulletins', to: '/tuteur/bulletins' }"
    />

    <Alert v-if="error" variant="destructive" class="app-alert">
      <AlertTitle>Erreur de chargement</AlertTitle>
      <AlertDescription>{{ error.message }}</AlertDescription>
    </Alert>

    <PageLoader v-if="status === 'pending'" />
    <template v-else-if="data">
      <EmptyState v-if="learners.length === 0" class="border-t-0 border-b" text="Aucun alternant sous votre responsabilité." icon="graduation-cap" />
      <section v-for="{ learner, card } in rows" :key="learner.id" class="border-b">
        <header class="app-x flex flex-wrap items-center gap-4 py-5">
          <UserAvatar :person="learner" size="lg" />
          <div class="min-w-0 flex-1 basis-52">
            <h2 class="text-xl font-medium">{{ fullName(learner) }}</h2>
            <p class="text-[15px] text-muted">
              {{ card ? `Bulletin publié le ${formatDayLong(card.publishedAt)}` : 'Pas encore de bulletin' }}
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <Badge v-if="card" :variant="signedCount(card.signatures.parties) === 2 ? 'success' : 'secondary'">
              {{ signatureSummary(card) }}
            </Badge>
            <Button v-if="card" variant="ghost" :to="`/tuteur/bulletins/carte/${card.id}`">
              <Icon name="i-pixel-notebook-solid" />
              Ouvrir
            </Button>
            <Button :variant="card ? 'outline' : 'default'" @click="openPublish(learner)">
              {{ card ? 'Republier' : 'Publier' }}
            </Button>
          </div>
        </header>
        <ReportCardView v-if="card" :snapshot="card.snapshot" :general-comment="card.generalComment" />
      </section>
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
