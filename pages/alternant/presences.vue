<script setup lang="ts">
import { toast } from 'vue-sonner'
import { formatHourFr } from '~/shared/utils/dates'
import type { AttendanceStatus } from '~/shared/utils/enums'
import {
  DEFAULT_PRESENCE_KIND,
  formatDuration,
  minutesFromTime,
  presenceEntryDaySchema,
  presenceKindIcon,
  presenceKindLabel,
  roundedNowTime,
  startOfWeekKey,
  timeFromMinutes,
  toDateKey,
  workedMinutes,
  MINUTES_IN_DAY,
  WORKDAY_MINUTES,
  type PresenceEntry,
  type PresenceKind
} from '~/shared/utils/presence-entries'

const { user } = useUserSession()

const fullDayFormatter = new Intl.DateTimeFormat('fr-FR', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
})

function readErrorMessage(err: unknown): string | null {
  const e = err as {
    statusMessage?: string
    data?: { statusMessage?: string; issues?: Array<{ message: string }> }
  }
  return e.data?.statusMessage || e.data?.issues?.[0]?.message || e.statusMessage || null
}

// --- Pointage journalier ------------------------------------------------------
const { data: entriesData, refresh: refreshEntries } = await useFetch<PresenceEntry[]>(
  '/api/presence-entries',
  { default: () => [], key: 'presence-entries' }
)
const entries = computed<PresenceEntry[]>(() => entriesData.value ?? [])

// Le jour courant est figé au rendu serveur puis réaligné sur le fuseau du
// navigateur à l'hydratation.
const today = ref<string>(toDateKey(new Date()))
const weekStart = ref<string>(startOfWeekKey(new Date()))

const todayLabel = computed<string>(() =>
  fullDayFormatter.format(new Date(`${today.value}T00:00:00`)).replace(/^./, (c) => c.toUpperCase())
)

const myEntries = computed<PresenceEntry[]>(() =>
  entries.value.filter((e) => e.studentId === user.value?.id)
)
const todayEntry = computed<PresenceEntry | null>(
  () => myEntries.value.find((e) => e.date === today.value) ?? null
)

const weekMinutes = computed<number>(() =>
  workedMinutes(myEntries.value.filter((e) => e.date >= weekStart.value))
)
const weekDays = computed<number>(
  () => myEntries.value.filter((e) => e.date >= weekStart.value).length
)

// --- Formulaire de pointage --------------------------------------------------
const dayForm = reactive<{
  date: string
  startTime: string
  endTime: string
  kind: PresenceKind
}>({
  date: today.value,
  startTime: '09:00',
  endTime: '17:00',
  kind: DEFAULT_PRESENCE_KIND
})

// Le fuseau du serveur n'est pas forcément celui du navigateur : on réaligne le
// jour courant (et le formulaire, tant qu'il n'a pas été ouvert) à l'hydratation.
onMounted(() => {
  const current = new Date()
  today.value = toDateKey(current)
  weekStart.value = startOfWeekKey(current)
  dayForm.date = today.value
})

const formOpen = ref<boolean>(false)
const formPending = ref<boolean>(false)
const formError = ref<string | null>(null)
const editingId = ref<string | null>(null)

const formMinutes = computed<number | null>(() => {
  const start = minutesFromTime(dayForm.startTime)
  const end = minutesFromTime(dayForm.endTime)
  return end > start ? end - start : null
})

function openCheckIn(): void {
  editingId.value = null
  dayForm.date = today.value
  // « Je suis arrivé à… » : l'heure courante est le point de départ le plus
  // probable, l'utilisateur n'a plus qu'à corriger. Le départ est proposé une
  // journée de travail plus tard — jamais avant l'arrivée, sinon le formulaire
  // s'ouvrirait déjà en erreur.
  dayForm.startTime = roundedNowTime(new Date())
  dayForm.endTime = timeFromMinutes(
    Math.min(minutesFromTime(dayForm.startTime) + WORKDAY_MINUTES, MINUTES_IN_DAY - 1)
  )
  dayForm.kind = DEFAULT_PRESENCE_KIND
  formError.value = null
  formOpen.value = true
}

function openEdit(entry: PresenceEntry): void {
  editingId.value = entry.id
  dayForm.date = entry.date
  dayForm.startTime = entry.startTime
  dayForm.endTime = entry.endTime
  dayForm.kind = entry.kind
  formError.value = null
  formOpen.value = true
}

async function submitDay(): Promise<void> {
  formPending.value = true
  formError.value = null
  try {
    await $fetch('/api/presence-entries', {
      method: 'POST',
      body: {
        date: dayForm.date,
        startTime: dayForm.startTime,
        endTime: dayForm.endTime,
        kind: dayForm.kind
      }
    })
    formOpen.value = false
    editingId.value = null
    await refreshEntries()
    toast.success('Journée pointée')
  } catch (err: unknown) {
    formError.value = readErrorMessage(err) ?? 'Impossible d\'enregistrer ce pointage.'
  } finally {
    formPending.value = false
  }
}

// --- Suppression d'un pointage ----------------------------------------------
const removeTarget = ref<PresenceEntry | null>(null)
const removeOpen = ref<boolean>(false)
const removePending = ref<boolean>(false)

function askRemove(entry: PresenceEntry): void {
  removeTarget.value = entry
  removeOpen.value = true
}

async function confirmRemove(): Promise<void> {
  if (!removeTarget.value) return
  removePending.value = true
  try {
    await $fetch(`/api/presence-entries/${removeTarget.value.id}`, { method: 'DELETE' })
    removeOpen.value = false
    removeTarget.value = null
    await refreshEntries()
    toast.success('Pointage supprimé')
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? 'Impossible de supprimer ce pointage.')
  } finally {
    removePending.value = false
  }
}

// --- Assiduité aux sessions --------------------------------------------------
interface LearnerItem {
  eventId: string
  title: string
  startTime: string
  status: AttendanceStatus | null
  minutesLate: number | null
}

interface LearnerSummary {
  total: number
  present: number
  absent: number
  retard: number
  excuse: number
  rate: number | null
}

interface LearnerAttendance {
  items: LearnerItem[]
  summary: LearnerSummary
}

const {
  data: learnerData
} = await useFetch<LearnerAttendance>(
  () => `/api/users/${user.value?.id ?? ''}/attendance`,
  {
    default: () => ({
      items: [],
      summary: { total: 0, present: 0, absent: 0, retard: 0, excuse: 0, rate: null }
    }),
    immediate: !!user.value?.id
  }
)

const learnerRate = computed<string>(() => {
  const rate = learnerData.value?.summary.rate
  return rate != null ? `${rate} %` : '-'
})

const { shown: entryRows, rest: entryRest, showAll: showAllEntries } = useShowMore(() => myEntries.value)
const { shown: sessionRows, rest: sessionRest, showAll: showAllSessions } = useShowMore(() => learnerData.value?.items ?? [])
</script>

<template>
  <div>
    <PageHeader
      title="Présences"
      subtitle="Pointez votre journée et suivez votre assiduité."
    />

    <!-- Pointage du jour -->
    <AppSection title="Pointage du jour" :description="todayLabel">
      <template #aside>
        <Badge :variant="todayEntry ? 'success' : 'secondary'">
          {{ todayEntry ? 'Journée pointée' : 'Pas encore pointé' }}
        </Badge>
      </template>

      <!-- État pointé -->
      <div v-if="todayEntry && !formOpen" class="app-row flex-wrap">
        <span class="app-tile" aria-hidden="true">
          <Icon :name="presenceKindIcon(todayEntry.kind)" class="size-[18px]" />
        </span>
        <div class="min-w-0 flex-1 basis-56">
          <p class="text-lg font-medium">
            De {{ todayEntry.startTime }} à {{ todayEntry.endTime }}, {{ formatDuration(todayEntry.minutes) }}
          </p>
          <p class="text-[15px] text-muted">
            {{ presenceKindLabel(todayEntry.kind) }}<template v-if="todayEntry.recordedBy">, pointé par {{ todayEntry.recordedBy.firstName }} {{ todayEntry.recordedBy.lastName }}</template>
          </p>
        </div>
        <div v-if="!todayEntry.locked" class="flex items-center gap-2">
          <Button variant="outline" @click="openEdit(todayEntry)">
            <Icon name="i-pixel-pen-solid" />
            Modifier
          </Button>
          <Button variant="ghost" @click="askRemove(todayEntry)">
            <Icon name="i-pixel-trash-solid" />
            Annuler
          </Button>
        </div>
        <p v-else class="flex items-center gap-2 text-[15px] text-muted">
          <Icon name="i-pixel-lock-solid" class="size-4 shrink-0" />
          Seul votre tuteur peut corriger ce pointage.
        </p>
      </div>

      <!-- Invitation à pointer -->
      <EmptyState v-else-if="!formOpen" text="Indiquez votre heure d'arrivée et votre heure de départ." icon="calender">
        <Button size="xl" class="px-4 text-[15px]" @click="openCheckIn">
          <Icon name="i-pixel-clock-solid" />
          Je suis là aujourd'hui
        </Button>
      </EmptyState>

      <!-- Formulaire -->
      <Form
        v-else
        :state="dayForm"
        :schema="presenceEntryDaySchema"
        class="app-x max-w-[860px] space-y-4 pb-7"
        @submit="submitDay"
      >
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField label="Jour" name="date" required>
            <Input v-model="dayForm.date" type="date" />
          </FormField>
          <FormField label="Arrivée" name="startTime" required>
            <Input v-model="dayForm.startTime" type="time" />
          </FormField>
          <FormField label="Départ" name="endTime" required>
            <Input v-model="dayForm.endTime" type="time" />
          </FormField>
        </div>

        <FormField label="Type de journée" name="kind" required>
          <PresenceKindPicker v-model="dayForm.kind" />
        </FormField>

        <div class="flex items-center justify-between gap-4 flex-wrap">
          <p class="text-sm text-[var(--ui-text-muted)]">
            <template v-if="formMinutes">
              Journée de <span class="text-[var(--ui-text)] font-medium">{{ formatDuration(formMinutes) }}</span>
            </template>
            <template v-else>
              L'heure de départ doit être postérieure à l'heure d'arrivée.
            </template>
          </p>
          <div class="flex items-center gap-2">
            <Button variant="ghost" @click="formOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="formPending">
              <Icon name="i-pixel-check-solid" />
              {{ editingId ? 'Mettre à jour' : 'Pointer' }}
            </Button>
          </div>
        </div>

        <Alert v-if="formError" variant="destructive">
          <Icon name="i-pixel-exclamation-triangle-solid" />
          <AlertTitle class="line-clamp-none">{{ formError }}</AlertTitle>
        </Alert>
      </Form>
    </AppSection>

    <div class="app-kpis">
      <StatCard
        label="Heures cette semaine"
        :value="formatDuration(weekMinutes)"
        highlight
        :hint="`${weekDays} jour${weekDays > 1 ? 's' : ''} pointé${weekDays > 1 ? 's' : ''}`"
      />
      <StatCard label="Taux de présence" :value="learnerRate" hint="Sessions" />
      <StatCard label="Absences" :value="learnerData?.summary.absent ?? 0" />
      <StatCard label="Retards" :value="learnerData?.summary.retard ?? 0" />
    </div>

    <div class="app-split">
      <AppSection title="Mes journées">
        <EmptyState v-if="myEntries.length === 0" text="Aucune journée pointée pour l'instant." icon="calender" />
        <PresenceEntryCard
          v-for="entry in entryRows"
          :key="entry.id"
          :entry="entry"
          @edit="openEdit"
          @remove="askRemove"
        />
        <ShowMore :rest="entryRest" @show="showAllEntries" />
      </AppSection>

      <AppSection title="Sessions">
        <EmptyState v-if="!learnerData?.items.length" text="Aucune session enregistrée." icon="book-bookmark" />
        <div v-for="item in sessionRows" :key="item.eventId" class="app-row">
          <DateTile :date="item.startTime" />
          <div class="min-w-0 flex-1">
            <p class="text-base font-medium">{{ item.title }}</p>
            <p class="text-[15px] text-muted">{{ formatHourFr(item.startTime) }}</p>
          </div>
          <AttendanceBadge :status="item.status" :minutes-late="item.minutesLate" />
        </div>
        <ShowMore :rest="sessionRest" @show="showAllSessions" />
      </AppSection>
    </div>

    <!-- Confirmation de suppression -->
    <Dialog v-model:open="removeOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Supprimer ce pointage ?</DialogTitle>
          <DialogDescription>
            La journée déclarée sera définitivement retirée du suivi.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" @click="removeOpen = false">
            Annuler
          </Button>
          <Button
            variant="destructive"
            :loading="removePending"
            @click="confirmRemove"
          >
            <Icon name="i-pixel-trash-solid" />
            Supprimer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
