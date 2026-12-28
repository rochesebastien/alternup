<script setup lang="ts">
import type { VisitStatus } from '~/shared/utils/enums'
import {
  visitCreateSchema,
  VISIT_MODE_OPTIONS,
  VISIT_STATUS_OPTIONS
} from '~/shared/utils/tutor-visits'

const { user } = useUserSession()

// --- Types ------------------------------------------------------------------
interface Person {
  id: string
  firstName: string
  lastName: string
}

interface TutorVisit {
  id: string
  tutorId: string
  studentId: string
  scheduledAt: string
  mode: string | null
  location: string | null
  status: string
  summary: string | null
  nextSteps: string | null
  student?: Person
  tutor?: Person
}

// --- Chargement -------------------------------------------------------------
const { data: visitsData, refresh } = await useFetch<TutorVisit[]>(
  '/api/tutor-visits',
  { default: () => [] }
)

// Apprenant suivi (sélecteur de la barre de navigation) : la liste se restreint
// à ses visites. Sans sélection, `filterByFocus` ne filtre rien.
const { focus, focusName, filterByFocus } = useLearnerFocus()

const visits = computed<TutorVisit[]>(() =>
  filterByFocus(visitsData.value ?? [], (v) => v.studentId)
)

// --- Alternants pour la planification ---------------------------------------
interface Learner {
  id: string
  firstName: string
  lastName: string
}

const { data: learners } = await useFetch<Learner[]>(
  () => `/api/tutors/${user.value?.id ?? '_'}/learners`,
  { default: () => [] }
)

const learnerItems = computed<Array<{ label: string, value: string }>>(() =>
  (learners.value ?? []).map((l) => ({
    label: `${l.firstName} ${l.lastName}`,
    value: l.id
  }))
)

// --- Création ----------------------------------------------------------------
const createOpen = ref<boolean>(false)
const createPending = ref<boolean>(false)
const createError = ref<string | null>(null)

const createState = reactive<{
  studentId: string
  scheduledAt: string
  mode: string
  location: string
}>({
  studentId: '',
  scheduledAt: '',
  mode: '',
  location: ''
})

function resetCreate(): void {
  createState.studentId = focus.value?.id ?? ''
  createState.scheduledAt = ''
  createState.mode = ''
  createState.location = ''
  createError.value = null
}

function openCreate(): void {
  resetCreate()
  createOpen.value = true
}

async function onCreateSubmit(): Promise<void> {
  createPending.value = true
  createError.value = null
  try {
    await $fetch('/api/tutor-visits', {
      method: 'POST',
      body: {
        studentId: createState.studentId,
        scheduledAt: createState.scheduledAt,
        mode: createState.mode || null,
        location: createState.location || null
      }
    })
    createOpen.value = false
    resetCreate()
    await refresh()
  } catch (err: unknown) {
    createError.value
      = (err as { data?: { message?: string } })?.data?.message
        ?? 'Impossible de planifier la visite.'
  } finally {
    createPending.value = false
  }
}

// --- Compte-rendu (édition) --------------------------------------------------
const editOpen = ref<boolean>(false)
const editPending = ref<boolean>(false)
const editError = ref<string | null>(null)
const editId = ref<string | null>(null)

const editState = reactive<{
  status: VisitStatus
  summary: string
  nextSteps: string
}>({
  status: 'planifiee',
  summary: '',
  nextSteps: ''
})

function openEdit(visit: TutorVisit): void {
  editId.value = visit.id
  editState.status = visit.status as VisitStatus
  editState.summary = visit.summary ?? ''
  editState.nextSteps = visit.nextSteps ?? ''
  editError.value = null
  editOpen.value = true
}

async function onEditSubmit(): Promise<void> {
  if (!editId.value) return
  editPending.value = true
  editError.value = null
  try {
    await $fetch(`/api/tutor-visits/${editId.value}`, {
      method: 'PUT',
      body: {
        status: editState.status,
        summary: editState.summary || null,
        nextSteps: editState.nextSteps || null
      }
    })
    editOpen.value = false
    editId.value = null
    await refresh()
  } catch (err: unknown) {
    editError.value
      = (err as { data?: { message?: string } })?.data?.message
        ?? 'Impossible d\'enregistrer le compte-rendu.'
  } finally {
    editPending.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      title="Visites"
      subtitle="Planifiez vos visites et gardez leurs comptes rendus."
    >
      <template #actions>
        <Button @click="openCreate">
          <Icon name="i-pixel-plus-solid" />
          Planifier une visite
        </Button>
      </template>
    </PageHeader>

    <EmptyState
      v-if="visits.length === 0"
      class="border-t-0 border-b"
      :text="focusName ? `Aucune visite planifiée pour ${focusName}.` : 'Aucune visite planifiée pour le moment.'"
      icon="calender"
    />
    <VisitRow v-for="visit in visits" :key="visit.id" :visit="visit" :person="visit.student">
      <Button variant="outline" @click="openEdit(visit)">
        <Icon name="i-pixel-notebook-solid" />
        Compte rendu
      </Button>
    </VisitRow>

    <!-- Modal de création -->
    <Dialog v-model:open="createOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Planifier une visite</DialogTitle>
        </DialogHeader>
        <Form
          :state="createState"
          :schema="visitCreateSchema"
          class="space-y-4"
          @submit="onCreateSubmit"
        >
          <FormField label="Alternant" name="studentId" required>
            <SearchSelect
              v-model="createState.studentId"
              :items="learnerItems"
              placeholder="Sélectionner un alternant…"
            />
          </FormField>

          <FormField label="Date et heure" name="scheduledAt" required>
            <Input
              v-model="createState.scheduledAt"
              type="datetime-local"
            />
          </FormField>

          <FormField label="Mode" name="mode">
            <Select v-model="createState.mode">
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un mode…" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in VISIT_MODE_OPTIONS"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Lieu" name="location">
            <Input v-model="createState.location" />
          </FormField>

          <Alert v-if="createError" variant="destructive">
            <AlertTitle class="line-clamp-none">{{ createError }}</AlertTitle>
          </Alert>

          <DialogFooter class="pt-2">
            <Button variant="ghost" @click="createOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="createPending">
              Planifier
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>

    <!-- Modal d'édition (compte-rendu) -->
    <Dialog v-model:open="editOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Compte rendu de visite</DialogTitle>
        </DialogHeader>
        <Form
          :state="editState"
          class="space-y-4"
          @submit="onEditSubmit"
        >
          <FormField label="Statut" name="status">
            <Select v-model="editState.status">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in VISIT_STATUS_OPTIONS"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Compte rendu" name="summary">
            <!-- `:rows` n'agit pas sur ce Textarea (il prend la hauteur de son contenu) :
                 `min-h-*` conserve la hauteur de départ. -->
            <Textarea v-model="editState.summary" :rows="5" class="min-h-29" />
          </FormField>

          <FormField label="Prochaines étapes" name="nextSteps">
            <Textarea v-model="editState.nextSteps" :rows="4" class="min-h-24" />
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
