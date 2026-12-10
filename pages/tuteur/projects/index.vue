<template>
  <div class="w-full px-6 py-10 space-y-6">
    <PageHeader
      title="Projets"
      :subtitle="`${projects.length} projet${projects.length > 1 ? 's' : ''}`"
    >
      <template #actions>
        <Button @click="openCreate">
          <Icon name="i-lucide-plus" />
          Nouveau projet
        </Button>
      </template>
    </PageHeader>

    <Alert v-if="error" variant="destructive">
      <AlertTitle>Erreur de chargement</AlertTitle>
      <AlertDescription>{{ error.message }}</AlertDescription>
    </Alert>

    <div class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] overflow-hidden">
      <Table :aria-busy="status === 'pending'">
        <!-- Chargement (rafraîchissement après une action) : filet animé sous
             l'en-tête, les lignes déjà affichées restent en place. -->
        <TableHeader
          :class="status === 'pending'
            ? 'relative after:absolute after:inset-x-0 after:bottom-0 after:z-1 after:h-px after:bg-primary after:animate-pulse'
            : undefined"
        >
          <TableRow class="hover:bg-transparent">
            <TableHead class="h-11 px-4">Titre</TableHead>
            <TableHead class="h-11 px-4">Type</TableHead>
            <TableHead class="h-11 px-4">Créé le</TableHead>
            <TableHead class="h-11 px-4"><span class="sr-only">Actions</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <!-- Survol de ligne (corps uniquement, pas l'en-tête) pour relier
               visuellement un projet à ses actions de fin de ligne. -->
          <TableRow
            v-for="project in projects"
            :key="project.id"
            class="hover:bg-[var(--ui-bg-muted)]"
          >
            <TableCell class="p-4">
              <NuxtLink
                :to="`/tuteur/projects/${project.id}`"
                class="font-medium text-[var(--ui-text)] hover:underline underline-offset-4"
              >
                {{ project.title }}
              </NuxtLink>
            </TableCell>
            <TableCell class="p-4">
              <Badge>
                {{ project.internal ? 'Interne' : 'Externe' }}
              </Badge>
            </TableCell>
            <TableCell class="p-4">
              <span class="text-sm text-[var(--ui-text-muted)]">{{ formatDate(project.createdAt) }}</span>
            </TableCell>
            <TableCell class="p-4">
              <div class="flex justify-end gap-1">
                <Tooltip>
                  <TooltipTrigger as-child>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      :aria-label="`Éditer ${project.title}`"
                      @click="openEdit(project)"
                    >
                      <Icon name="i-lucide-pencil" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Modifier le projet</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger as-child>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      :aria-label="`Supprimer ${project.title}`"
                      @click="openRemove(project)"
                    >
                      <Icon name="i-lucide-trash-2" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Supprimer le projet</TooltipContent>
                </Tooltip>
              </div>
            </TableCell>
          </TableRow>
          <TableEmpty
            v-if="projects.length === 0"
            :colspan="4"
            class="text-[var(--ui-text-muted)]"
          >
            Aucun projet pour le moment. Créez-en un pour commencer.
          </TableEmpty>
        </TableBody>
      </Table>
    </div>

    <Dialog v-model:open="formOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>{{ editing ? 'Éditer le projet' : 'Nouveau projet' }}</DialogTitle>
        </DialogHeader>
        <Form
          :state="formState"
          :schema="projectCreateSchema"
          class="space-y-4"
          @submit="onFormSubmit"
        >
          <FormField label="Titre" name="title" required>
            <Input v-model="formState.title" />
          </FormField>

          <FormField label="Description" name="description">
            <!-- `:rows` n'agit pas sur ce Textarea (il prend la hauteur de son contenu) :
                 `min-h-*` conserve la hauteur de départ. -->
            <Textarea v-model="formState.description" :rows="4" class="min-h-24" />
          </FormField>

          <FormField name="internal">
            <label class="flex items-center gap-2 text-sm font-medium text-[var(--ui-text)]">
              <Checkbox v-model="formState.internal" />
              Projet interne
            </label>
          </FormField>

          <Alert v-if="formError" variant="destructive">
            <AlertTitle class="line-clamp-none">{{ formError }}</AlertTitle>
          </Alert>

          <DialogFooter class="pt-2">
            <Button variant="ghost" @click="formOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="formPending">
              {{ editing ? 'Enregistrer' : 'Créer' }}
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="removeOpen">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Supprimer ce projet ?</DialogTitle>
          <DialogDescription>
            Le projet <span class="font-semibold">{{ pendingRemove?.title }}</span> et
            toutes ses missions associées seront supprimés. Cette action est
            irréversible.
          </DialogDescription>
        </DialogHeader>

        <Alert v-if="removeError" variant="destructive">
          <AlertTitle class="line-clamp-none">{{ removeError }}</AlertTitle>
        </Alert>

        <DialogFooter class="pt-2">
          <Button variant="ghost" @click="removeOpen = false">
            Annuler
          </Button>
          <Button variant="destructive" :loading="removePending" @click="confirmRemove">
            Supprimer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import {
  projectCreateSchema,
  type ProjectCreateInput
} from '~/shared/utils/projects'

interface ProjectListItem {
  id: string
  title: string
  description: string | null
  internal: boolean
  createdAt: string
  createdBy: { id: string; firstName: string; lastName: string; email: string } | null
}

const {
  data,
  status,
  error,
  refresh
} = await useFetch<ProjectListItem[]>('/api/projects', { default: () => [] })

const projects = computed(() => data.value ?? [])

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
})

function formatDate(value: string): string {
  return dateFormatter.format(new Date(value))
}

const formOpen = ref(false)
const editing = ref<ProjectListItem | null>(null)
const formState = reactive<{ title: string; description: string; internal: boolean }>({
  title: '',
  description: '',
  internal: true
})
const formPending = ref(false)
const formError = ref<string | null>(null)

function openCreate() {
  editing.value = null
  formState.title = ''
  formState.description = ''
  formState.internal = true
  formError.value = null
  formOpen.value = true
}

function openEdit(project: ProjectListItem) {
  editing.value = project
  formState.title = project.title
  formState.description = project.description ?? ''
  formState.internal = project.internal
  formError.value = null
  formOpen.value = true
}

async function onFormSubmit() {
  formPending.value = true
  formError.value = null
  const body: ProjectCreateInput = {
    title: formState.title,
    description: formState.description.trim() === '' ? null : formState.description,
    internal: formState.internal
  }
  try {
    if (editing.value) {
      await $fetch(`/api/projects/${editing.value.id}`, { method: 'PUT', body })
      toast.success('Projet mis à jour')
    } else {
      await $fetch('/api/projects', { method: 'POST', body })
      toast.success('Projet créé')
    }
    formOpen.value = false
    await refresh()
  } catch (err: unknown) {
    formError.value = readErrorMessage(err) ?? 'Impossible d\'enregistrer le projet.'
  } finally {
    formPending.value = false
  }
}

const removeOpen = ref(false)
const pendingRemove = ref<ProjectListItem | null>(null)
const removePending = ref(false)
const removeError = ref<string | null>(null)

function openRemove(project: ProjectListItem) {
  pendingRemove.value = project
  removeError.value = null
  removeOpen.value = true
}

async function confirmRemove() {
  if (!pendingRemove.value) return
  removePending.value = true
  removeError.value = null
  try {
    await $fetch(`/api/projects/${pendingRemove.value.id}`, { method: 'DELETE' })
    removeOpen.value = false
    await refresh()
    toast.success('Projet supprimé')
  } catch (err: unknown) {
    removeError.value = readErrorMessage(err) ?? 'Impossible de supprimer ce projet.'
  } finally {
    removePending.value = false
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
