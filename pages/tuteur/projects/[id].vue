<template>
  <div class="w-full px-6 py-10 space-y-6">
    <Button variant="link" to="/tuteur/projects">
      <Icon name="i-lucide-arrow-left" />
      Retour aux projets
    </Button>

    <div v-if="status === 'pending'" class="flex justify-center py-12">
      <Icon name="i-lucide-loader-2" class="animate-spin h-6 w-6 text-[var(--ui-text-dimmed)]" />
    </div>

    <Alert v-else-if="error" variant="destructive">
      <AlertTitle>Erreur</AlertTitle>
      <AlertDescription>{{ error.message }}</AlertDescription>
    </Alert>

    <template v-else-if="project">
      <PageHeader :title="project.title">
        <template #actions>
          <Badge>
            {{ project.internal ? 'Interne' : 'Externe' }}
          </Badge>
        </template>
      </PageHeader>

      <p v-if="project.description" class="text-[var(--ui-text-toned)] whitespace-pre-line -mt-1">
        {{ project.description }}
      </p>
      <p v-else class="text-[var(--ui-text-dimmed)] -mt-1">Aucune description.</p>

      <div class="pt-2">
        <div class="flex items-end justify-between gap-4 mb-4">
          <div>
            <h2 class="text-base font-semibold text-[var(--ui-text)]">Missions</h2>
            <p class="text-sm text-[var(--ui-text-muted)] mt-0.5">
              {{ project.assignments.length }} mission{{ project.assignments.length > 1 ? 's' : '' }}
            </p>
          </div>
          <Button @click="openAssign">
            <Icon name="i-lucide-plus" />
            Assigner un alternant
          </Button>
        </div>

        <div
          v-if="project.assignments.length === 0"
          class="rounded-lg border border-dashed border-[var(--ui-border)] text-[var(--ui-text-muted)] text-sm py-10 text-center"
        >
          Aucune mission n'est encore attribuée pour ce projet.
        </div>

        <ul v-else class="space-y-3">
          <li
            v-for="assignment in project.assignments"
            :key="assignment.id"
            class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-4 flex flex-col gap-3"
          >
            <div class="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <p class="font-medium text-[var(--ui-text)]">
                  {{ assignment.student.firstName }} {{ assignment.student.lastName }}
                </p>
                <p class="text-sm text-[var(--ui-text-muted)]">{{ assignment.student.email }}</p>
              </div>
              <div class="flex items-center gap-1">
                <Badge
                  :variant="STATUS_BADGE_VARIANTS[projectStatusColor(assignment.status)]"
                  class="mr-1"
                >
                  {{ projectStatusLabel(assignment.status) }}
                </Badge>
                <Tooltip>
                  <TooltipTrigger as-child>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      :aria-label="`Éditer la mission de ${assignment.student.firstName}`"
                      @click="openEditAssignment(assignment)"
                    >
                      <Icon name="i-lucide-pencil" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Modifier la mission</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger as-child>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      :aria-label="`Retirer ${assignment.student.firstName}`"
                      @click="openRemoveAssignment(assignment)"
                    >
                      <Icon name="i-lucide-trash-2" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Retirer la mission</TooltipContent>
                </Tooltip>
              </div>
            </div>

            <div v-if="assignment.tutorComment" class="rounded-md bg-[var(--ui-bg-muted)] p-3">
              <p class="text-xs text-[var(--ui-text-dimmed)] font-pixel uppercase tracking-[0.04em] mb-1">Commentaire tuteur</p>
              <p class="text-sm text-[var(--ui-text-toned)] whitespace-pre-line">
                {{ assignment.tutorComment }}
              </p>
            </div>

            <div v-if="assignment.updates.length" class="rounded-md bg-[var(--ui-bg-muted)] p-3">
              <p class="text-xs text-[var(--ui-text-dimmed)] font-pixel uppercase tracking-[0.04em] mb-3">
                Journal des retours ({{ assignment.updates.length }})
              </p>
              <UpdateTimeline :items="assignment.updates" />
            </div>
          </li>
        </ul>
      </div>
    </template>

    <!-- Assigner -->
    <Dialog v-model:open="assignOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Assigner un alternant</DialogTitle>
        </DialogHeader>
        <Form
          :state="assignState"
          :schema="assignSchema"
          class="space-y-4"
          @submit="onAssignSubmit"
        >
          <FormField label="Alternant ou stagiaire" name="studentId" required>
            <Select v-model="assignState.studentId">
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner un alternant…" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in learnerItems"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
            <template #help>
              <span v-if="learnerItems.length === 0" class="text-xs text-amber-600">
                Aucun alternant sous votre responsabilité.
                <NuxtLink to="/tuteur/alternants" class="underline">Ajouter d'abord un alternant</NuxtLink>.
              </span>
            </template>
          </FormField>

          <FormField label="Statut initial" name="status">
            <Select v-model="assignState.status">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in statusItems"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Commentaire tuteur (optionnel)" name="tutorComment">
            <!-- `:rows` n'agit pas sur ce Textarea (il prend la hauteur de son contenu) :
                 `min-h-*` conserve la hauteur de départ. -->
            <Textarea v-model="assignState.tutorComment" :rows="3" class="min-h-19" />
          </FormField>

          <Alert v-if="assignError" variant="destructive">
            <AlertTitle class="line-clamp-none">{{ assignError }}</AlertTitle>
          </Alert>

          <DialogFooter class="pt-2">
            <Button variant="ghost" @click="assignOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="assignPending">
              Assigner
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>

    <!-- Éditer mission -->
    <Dialog v-model:open="editAssignOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Mettre à jour la mission</DialogTitle>
        </DialogHeader>
        <Form
          :state="editAssignState"
          :schema="assignmentUpdateSchema"
          class="space-y-4"
          @submit="onEditAssignmentSubmit"
        >
          <FormField label="Statut" name="status">
            <Select v-model="editAssignState.status">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="item in statusItems"
                  :key="item.value"
                  :value="item.value"
                >
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Commentaire tuteur" name="tutorComment">
            <Textarea v-model="editAssignState.tutorComment" :rows="3" class="min-h-19" />
          </FormField>

          <Alert v-if="editAssignError" variant="destructive">
            <AlertTitle class="line-clamp-none">{{ editAssignError }}</AlertTitle>
          </Alert>

          <DialogFooter class="pt-2">
            <Button variant="ghost" @click="editAssignOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="editAssignPending">
              Enregistrer
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>

    <!-- Retirer mission -->
    <Dialog v-model:open="removeAssignOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Retirer cette mission ?</DialogTitle>
          <DialogDescription>
            La mission sera retirée. Le compte de l'alternant n'est pas affecté.
          </DialogDescription>
        </DialogHeader>
        <Alert v-if="removeAssignError" variant="destructive">
          <AlertTitle class="line-clamp-none">{{ removeAssignError }}</AlertTitle>
        </Alert>
        <DialogFooter class="pt-2">
          <Button variant="ghost" @click="removeAssignOpen = false">
            Annuler
          </Button>
          <Button variant="destructive" :loading="removeAssignPending" @click="confirmRemoveAssignment">
            Retirer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { z } from 'zod'
import { toast } from 'vue-sonner'
import type { BadgeVariants } from '~/components/ui/badge'
import { ProjectStatus } from '~/shared/utils/enums'
import {
  PROJECT_STATUS_OPTIONS,
  assignmentUpdateSchema,
  projectStatusColor,
  projectStatusLabel
} from '~/shared/utils/projects'

interface AssignmentUpdate {
  id: string
  body: string
  status: ProjectStatus | null
  createdAt: string
  author: { id: string; firstName: string; lastName: string; role: string }
}

interface AssignmentWithStudent {
  id: string
  projectId: string
  studentId: string
  status: ProjectStatus
  tutorComment: string | null
  studentComment: string | null
  startedAt: string | null
  updatedAt: string
  student: { id: string; firstName: string; lastName: string; email: string }
  updates: AssignmentUpdate[]
}

interface ProjectDetail {
  id: string
  title: string
  description: string | null
  internal: boolean
  createdAt: string
  createdBy: { id: string; firstName: string; lastName: string; email: string } | null
  assignments: AssignmentWithStudent[]
}

const route = useRoute()
const { user } = useUserSession()
// Forwarde les cookies de session lors du rendu serveur (sinon 401 sur les $fetch SSR)
const requestFetch = useRequestFetch()

const {
  data: project,
  status,
  error,
  refresh
} = await useFetch<ProjectDetail>(() => `/api/projects/${route.params.id}`)

interface LearnerRef {
  id: string
  firstName: string
  lastName: string
  email: string
}

const learners = ref<LearnerRef[]>([])
watch(
  () => user.value?.id,
  async (id) => {
    if (!id) return
    learners.value = await requestFetch<LearnerRef[]>(`/api/tutors/${id}/learners`)
  },
  { immediate: true }
)

const learnerItems = computed(() =>
  learners.value.map((l) => ({
    label: `${l.firstName} ${l.lastName} (${l.email})`,
    value: l.id
  }))
)

const statusItems = PROJECT_STATUS_OPTIONS

// Ton du badge de statut : `projectStatusColor` (partagé) parle encore en
// couleurs sémantiques, le composant `Badge` en variantes.
const STATUS_BADGE_VARIANTS: Record<ReturnType<typeof projectStatusColor>, BadgeVariants['variant']> = {
  neutral: 'secondary',
  primary: 'brand',
  success: 'success',
  error: 'destructive'
}

const assignSchema = z.object({
  studentId: z.string().uuid('Sélection requise'),
  status: z.nativeEnum(ProjectStatus),
  tutorComment: z.string().trim().max(5000).optional()
})

const assignOpen = ref(false)
const assignState = reactive<{
  studentId: string
  status: ProjectStatus
  tutorComment: string
}>({
  studentId: '',
  status: ProjectStatus.non_demarre,
  tutorComment: ''
})
const assignPending = ref(false)
const assignError = ref<string | null>(null)

function openAssign() {
  assignState.studentId = ''
  assignState.status = ProjectStatus.non_demarre
  assignState.tutorComment = ''
  assignError.value = null
  assignOpen.value = true
}

async function onAssignSubmit() {
  if (!project.value) return
  assignPending.value = true
  assignError.value = null
  try {
    await $fetch('/api/project-assignments', {
      method: 'POST',
      body: {
        projectId: project.value.id,
        studentId: assignState.studentId,
        status: assignState.status,
        tutorComment: assignState.tutorComment.trim() === '' ? null : assignState.tutorComment
      }
    })
    assignOpen.value = false
    await refresh()
    toast.success('Mission assignée')
  } catch (err: unknown) {
    assignError.value = readErrorMessage(err) ?? 'Impossible d\'assigner cet alternant.'
  } finally {
    assignPending.value = false
  }
}

const editAssignOpen = ref(false)
const editingAssignment = ref<AssignmentWithStudent | null>(null)
const editAssignState = reactive<{
  status: ProjectStatus
  tutorComment: string
}>({
  status: ProjectStatus.non_demarre,
  tutorComment: ''
})
const editAssignPending = ref(false)
const editAssignError = ref<string | null>(null)

function openEditAssignment(assignment: AssignmentWithStudent) {
  editingAssignment.value = assignment
  editAssignState.status = assignment.status
  editAssignState.tutorComment = assignment.tutorComment ?? ''
  editAssignError.value = null
  editAssignOpen.value = true
}

async function onEditAssignmentSubmit() {
  if (!editingAssignment.value) return
  editAssignPending.value = true
  editAssignError.value = null
  try {
    await $fetch(`/api/project-assignments/${editingAssignment.value.id}`, {
      method: 'PUT',
      body: {
        status: editAssignState.status,
        tutorComment:
          editAssignState.tutorComment.trim() === '' ? null : editAssignState.tutorComment
      }
    })
    editAssignOpen.value = false
    await refresh()
    toast.success('Mission mise à jour')
  } catch (err: unknown) {
    editAssignError.value =
      readErrorMessage(err) ?? 'Impossible de mettre à jour cette mission.'
  } finally {
    editAssignPending.value = false
  }
}

const removeAssignOpen = ref(false)
const pendingRemoveAssignment = ref<AssignmentWithStudent | null>(null)
const removeAssignPending = ref(false)
const removeAssignError = ref<string | null>(null)

function openRemoveAssignment(assignment: AssignmentWithStudent) {
  pendingRemoveAssignment.value = assignment
  removeAssignError.value = null
  removeAssignOpen.value = true
}

async function confirmRemoveAssignment() {
  if (!pendingRemoveAssignment.value) return
  removeAssignPending.value = true
  removeAssignError.value = null
  try {
    await $fetch(`/api/project-assignments/${pendingRemoveAssignment.value.id}`, {
      method: 'DELETE'
    })
    removeAssignOpen.value = false
    await refresh()
    toast.success('Mission retirée')
  } catch (err: unknown) {
    removeAssignError.value =
      readErrorMessage(err) ?? 'Impossible de retirer cette mission.'
  } finally {
    removeAssignPending.value = false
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
