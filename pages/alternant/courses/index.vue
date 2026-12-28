<template>
  <div>
    <PageHeader
      title="Cours"
      subtitle="Notez chaque session : votre résultat et ce que vous avez vu."
    />

    <Alert v-if="eventsError" variant="destructive" class="app-alert">
      <AlertTitle>Erreur de chargement</AlertTitle>
      <AlertDescription>{{ eventsError.message }}</AlertDescription>
    </Alert>

    <PageLoader v-if="eventsStatus === 'pending'" />
    <EmptyState
      v-else-if="sessions.length === 0"
      class="border-t-0 border-b"
      text="Aucun cours n'est pour le moment programmé dans votre agenda."
      icon="book-bookmark"
    />

    <details
      v-for="{ session, note } in rows"
      v-else
      :key="session.id"
      class="group border-b"
      :open="session.id === firstToFill"
    >
      <summary class="app-row cursor-pointer list-none !border-t-0 [&::-webkit-details-marker]:hidden">
        <DateTile :date="session.startTime" />
        <span class="min-w-0 flex-1">
          <span class="block text-lg font-medium">{{ session.courseAssignment.course.title }}</span>
          <span class="block text-[15px] text-muted">
            De {{ formatHourFr(session.startTime) }} à {{ formatHourFr(session.endTime) }}
          </span>
        </span>
        <span v-if="note?.grade != null" class="font-display text-lg font-medium">{{ String(note.grade).replace('.', ',') }}/20</span>
        <Badge v-else-if="note" variant="success">Remplie</Badge>
        <span v-else class="text-[15px] text-muted max-sm:hidden">À remplir</span>
        <Icon name="i-pixel-angle-down-solid" class="size-[18px] shrink-0 transition-transform group-open:rotate-180" />
      </summary>

      <Form
        :state="stateFor(session)"
        :schema="noteFormSchema"
        class="app-x max-w-[860px] space-y-4 pt-2 pb-7 sm:pl-[100px]"
        @submit="onSubmit(session)"
      >
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <FormField label="Note (sur 20)" name="grade">
            <Input
              v-model="stateFor(session).grade"
              type="number"
              min="0"
              max="20"
              step="0.25"
              placeholder="-"
            />
          </FormField>

          <FormField label="Notions vues" name="notions" class="sm:col-span-2">
            <Input
              v-model="stateFor(session).notions"
              placeholder="Algèbre, Géométrie, …"
            />
            <template #help>
              Séparées par des virgules.
            </template>
          </FormField>
        </div>

        <FormField label="Commentaire" name="comment">
          <Textarea
            v-model="stateFor(session).comment"
            :rows="3"
            placeholder="Ce que vous avez retenu, ce qui reste flou…"
          />
        </FormField>

        <Alert v-if="errors[session.id]" variant="destructive">
          <AlertTitle class="line-clamp-none">{{ errors[session.id] ?? '' }}</AlertTitle>
        </Alert>

        <div>
          <Button type="submit" size="xl" class="px-4 text-[15px]" :loading="pending[session.id]">
            Enregistrer
          </Button>
        </div>
      </Form>
    </details>
    <ShowMore :rest="rest" @show="showAll" />
  </div>
</template>

<script setup lang="ts">
import { z } from 'zod'
import { toast } from 'vue-sonner'
import { formatHourFr } from '~/shared/utils/dates'
import {
  findNoteForSession,
  notionsToString,
  parseNotions,
  type NoteByAssignmentRef
} from '~/shared/utils/course-notes'

interface CourseRef {
  id: string
  title: string
}

interface AssignmentRef {
  id: string
  course: CourseRef
}

interface CalendarEvent {
  id: string
  studentId: string
  tutorId: string
  title: string
  startTime: string
  endTime: string
  courseAssignmentId: string | null
  courseAssignment: AssignmentRef | null
}

interface CourseNote extends NoteByAssignmentRef {
  assignment?: { course?: CourseRef }
}

const { user } = useUserSession()

const {
  data: events,
  status: eventsStatus,
  error: eventsError,
  refresh: refreshEvents
} = await useFetch<CalendarEvent[]>(
  () => `/api/users/${user.value?.id ?? ''}/calendar`,
  { default: () => [] }
)

const { data: notes, refresh: refreshNotes } = await useFetch<CourseNote[]>(
  '/api/course-notes',
  { default: () => [] }
)

const sessions = computed(() =>
  (events.value ?? [])
    .filter((e): e is CalendarEvent & { courseAssignment: AssignmentRef } =>
      e.courseAssignment !== null
    )
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime())
)

function existingNoteFor(session: CalendarEvent): CourseNote | null {
  if (!session.courseAssignmentId) return null
  return (
    (findNoteForSession(notes.value ?? [], session.courseAssignmentId, session.startTime) as
      | CourseNote
      | null) ?? null
  )
}

const { shown, rest, showAll } = useShowMore(() => sessions.value, 12)
const rows = computed(() => shown.value.map((session) => ({ session, note: existingNoteFor(session) })))

// Au chargement, la dernière session passée encore vide est ouverte.
const firstToFill = sessions.value.find(
  (s) => new Date(s.startTime) <= new Date() && !existingNoteFor(s)
)?.id

interface NoteFormState {
  /** Un champ `type="number"` rend un nombre dès la première frappe. */
  grade: string | number
  comment: string
  notions: string
}

const noteFormSchema = z.object({
  grade: z
    .union([z.string(), z.number()])
    .optional()
    .refine(
      (v) => {
        const n = Number(v ?? '')
        return !Number.isNaN(n) && n >= 0 && n <= 20
      },
      { message: 'Doit être un nombre entre 0 et 20' }
    ),
  comment: z.string().trim().max(5000).optional(),
  notions: z.string().trim().max(2000).optional()
})

const states = reactive<Record<string, NoteFormState>>({})
const pending = reactive<Record<string, boolean>>({})
const errors = reactive<Record<string, string | null>>({})

function stateFor(session: CalendarEvent): NoteFormState {
  let current = states[session.id]
  if (!current) {
    const existing = existingNoteFor(session)
    current = {
      grade: existing?.grade != null ? String(existing.grade) : '',
      comment: existing?.comment ?? '',
      notions: existing ? notionsToString(existing.notionsCovered) : ''
    }
    states[session.id] = current
  }
  return current
}

async function onSubmit(session: CalendarEvent) {
  const state = stateFor(session)
  pending[session.id] = true
  errors[session.id] = null

  const trimmedGrade = String(state.grade ?? '').trim()
  const body = {
    grade: trimmedGrade === '' ? null : Number(trimmedGrade),
    comment: state.comment.trim() === '' ? null : state.comment,
    notionsCovered: state.notions.trim() === '' ? null : parseNotions(state.notions)
  }

  try {
    await $fetch(`/api/events/${session.id}/notes`, { method: 'POST', body })
    toast.success('Note enregistrée')
    await Promise.all([refreshNotes(), refreshEvents()])
  } catch (err: unknown) {
    errors[session.id] = readErrorMessage(err) ?? 'Impossible d\'enregistrer.'
  } finally {
    pending[session.id] = false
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
