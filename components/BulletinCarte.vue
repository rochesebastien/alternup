<script setup lang="ts">
import { toast } from 'vue-sonner'
import { spacePrefixOf } from '~/shared/utils/auth-redirect'
import { formatDayLong } from '~/shared/utils/dates'
import type { ReportCardSnapshot } from '~/shared/utils/report-periods'
import type { SignatureBlock } from '~/shared/utils/signatures'

/**
 * Fiche d'un bulletin (consultation, signature, export PDF), partagée par
 * /tuteur/bulletins/carte/[id] et /alternant/bulletins/carte/[id] : le rendu
 * est identique quel que soit le rôle, seule la signature dépend de l'identité.
 */

interface PersonRef {
  id: string
  firstName: string
  lastName: string
}

interface CardDetail {
  id: string
  periodId: string
  studentId: string
  generalComment: string | null
  snapshot: ReportCardSnapshot | null
  publishedAt: string | null
  createdAt: string
  updatedAt: string
  period: {
    id: string
    label: string
    startDate: string
    endDate: string
    tutorId: string
    tutor: PersonRef
  }
  student: PersonRef
  signatures: SignatureBlock
}

const route = useRoute()
const { user } = useUserSession()
const space = computed<string>(() => spacePrefixOf(route.path) ?? '/alternant')

const { data: card, status, error, refresh } = await useFetch<CardDetail>(
  () => `/api/report-cards/${route.params.id}`
)

const emptySnapshot: ReportCardSnapshot = {
  courses: [],
  overallAverage: null,
  attendance: { total: 0, present: 0, absent: 0, retard: 0, excuse: 0, rate: null }
}

const snapshot = computed<ReportCardSnapshot>(() => card.value?.snapshot ?? emptySnapshot)

const studentName = computed<string>(() =>
  card.value ? `${card.value.student.firstName} ${card.value.student.lastName}` : ''
)

const tutorName = computed<string>(() =>
  card.value ? `${card.value.period.tutor.firstName} ${card.value.period.tutor.lastName}` : ''
)

/* --- Dates --- */
function formatDate(value: string | null): string {
  return value ? formatDayLong(value) : '-'
}

const periodRange = computed<string>(() =>
  card.value
    ? `Du ${formatDate(card.value.period.startDate)} au ${formatDate(card.value.period.endDate)}`
    : ''
)

const identity = computed(() => [
  ['Alternant', studentName.value],
  ['Tuteur', tutorName.value],
  ['Période', card.value?.period.label ?? ''],
  ['Publié le', formatDate(card.value?.publishedAt ?? null)]
] as const)

/* --- Signature --- */
const signPending = ref(false)
const signError = ref<string | null>(null)

async function onSign(): Promise<void> {
  if (!card.value) return
  signPending.value = true
  signError.value = null
  try {
    await $fetch(`/api/report-cards/${card.value.id}/sign`, { method: 'POST' })
    await refresh()
    toast.success('Bulletin signé')
  } catch (err: unknown) {
    signError.value = readErrorMessage(err) ?? 'La signature a échoué.'
  } finally {
    signPending.value = false
  }
}

/* --- Export PDF (impression navigateur, aucune lib externe) --- */
function onPrint(): void {
  if (import.meta.client) window.print()
}

function readErrorMessage(err: unknown): string | null {
  const e = err as { statusMessage?: string; data?: { statusMessage?: string } }
  return e.data?.statusMessage || e.statusMessage || null
}
</script>

<template>
  <div>
    <PageLoader v-if="status === 'pending'" />

    <Alert v-else-if="error" variant="destructive" class="app-alert">
      <AlertTitle>Bulletin introuvable</AlertTitle>
      <AlertDescription>Ce bulletin n'existe pas ou ne vous est pas accessible.</AlertDescription>
    </Alert>

    <template v-else-if="card">
      <!-- En-tête imprimé (masqué à l'écran) -->
      <div class="print-only border-b pb-3 mb-6">
        <p class="text-lg font-extrabold tracking-tight">alternup</p>
        <p class="text-xs text-muted">Bulletin périodique</p>
      </div>

      <PageHeader
        :title="`Bulletin ${card.period.label}`"
        :subtitle="periodRange"
        :parent="{ label: 'Bulletins', to: `${space}/bulletins` }"
      >
        <template #actions>
          <Button variant="outline" class="print:hidden" @click="onPrint">
            <Icon name="i-pixel-print-solid" />
            Exporter en PDF
          </Button>
        </template>
      </PageHeader>

      <!-- Identité -->
      <dl class="app-dl app-x grid grid-cols-2 gap-x-6 gap-y-5 border-b py-6 print-avoid-break sm:grid-cols-4 print:grid-cols-4">
        <div v-for="[label, value] in identity" :key="label">
          <dt>{{ label }}</dt>
          <dd>{{ value }}</dd>
        </div>
      </dl>

      <ReportCardDocument :snapshot="snapshot" :general-comment="card.generalComment" />

      <DocumentSignatures
        :block="card.signatures"
        :current-user-id="user?.id ?? null"
        :pending="signPending"
        :error-message="signError"
        @sign="onSign"
      />

      <p class="print-only pt-4 text-xs text-muted">
        Document généré par Alternup. Les signatures ci-dessus sont horodatées
        et conservées en base.
      </p>
    </template>
  </div>
</template>
