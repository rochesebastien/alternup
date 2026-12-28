<template>
  <div>
    <PageHeader
      title="Missions"
      subtitle="Racontez votre avancement, votre tuteur le lit ici."
    />

    <Alert v-if="error" variant="destructive" class="app-alert">
      <AlertTitle>Erreur de chargement</AlertTitle>
      <AlertDescription>{{ error.message }}</AlertDescription>
    </Alert>

    <PageLoader v-if="status === 'pending'" />
    <EmptyState v-else-if="missions.length === 0" class="border-t-0 border-b" text="Aucune mission ne vous est encore attribuée." icon="briefcase" />

    <section v-for="mission in missions" v-else :key="mission.id" class="app-split border-b">
      <div>
        <header class="app-x flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-6">
          <div class="min-w-0">
            <h2 class="text-2xl leading-tight font-medium">{{ mission.project.title }}</h2>
            <p class="mt-1 text-[15px] text-muted">{{ mission.project.internal ? 'Projet interne' : 'Projet externe' }}</p>
          </div>
          <Badge :variant="STATUS_BADGE_VARIANTS[projectStatusColor(mission.status)]">
            {{ projectStatusLabel(mission.status) }}
          </Badge>
        </header>
        <div v-if="mission.tutorComment" class="app-x border-t bg-muted py-4">
          <p class="text-sm text-muted">Commentaire de votre tuteur</p>
          <p class="mt-1 text-base whitespace-pre-line">{{ mission.tutorComment }}</p>
        </div>
        <UpdateTimeline :items="mission.updates" empty-text="Publiez votre premier retour sur cette mission." />
      </div>

      <!-- Publier un nouveau retour -->
      <Form
        :state="formStateFor(mission)"
        :schema="updateFormSchema"
        class="app-x space-y-4 bg-muted py-6"
        @submit="onSubmit(mission)"
      >
        <h3 class="text-xl font-medium">Nouveau retour</h3>
        <FormField label="Avancement" name="status">
          <Select v-model="formStateFor(mission).status">
            <SelectTrigger class="bg-background">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="item in statusItems" :key="item.value" :value="item.value">
                {{ item.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </FormField>

        <FormField label="Votre message" name="body">
          <Textarea
            v-model="formStateFor(mission).body"
            :rows="4"
            class="min-h-28 bg-background"
            placeholder="Où en êtes-vous ? Ce que vous avez fait, ce qui bloque, la suite…"
          />
        </FormField>

        <Alert v-if="errors[mission.id]" variant="destructive">
          <AlertTitle class="line-clamp-none">{{ errors[mission.id] ?? '' }}</AlertTitle>
        </Alert>

        <Button type="submit" size="xl" class="px-4 text-[15px]" :loading="pending[mission.id]">
          <Icon name="i-pixel-plane-solid" />
          Publier le retour
        </Button>
      </Form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { BadgeVariants } from '~/components/ui/badge'
import { ProjectStatus } from '~/shared/utils/enums'
import type { Role } from '~/shared/utils/enums'
import {
  PROJECT_STATUS_OPTIONS,
  projectStatusColor,
  projectStatusLabel
} from '~/shared/utils/projects'
import { projectUpdateCreateSchema } from '~/shared/utils/project-updates'

interface MissionUpdate {
  id: string
  body: string
  status: ProjectStatus | null
  createdAt: string
  author: { id: string; firstName: string; lastName: string; role: Role }
}

interface Mission {
  id: string
  projectId: string
  studentId: string
  status: ProjectStatus
  tutorComment: string | null
  studentComment: string | null
  startedAt: string | null
  updatedAt: string
  project: { id: string; title: string; internal: boolean; createdById: string | null }
  updates: MissionUpdate[]
}

/** Couleur de statut (`projectStatusColor`) → variante du Badge. */
const STATUS_BADGE_VARIANTS: Record<
  ReturnType<typeof projectStatusColor>,
  BadgeVariants['variant']
> = {
  neutral: 'secondary',
  primary: 'brand',
  success: 'success',
  error: 'destructive'
}

const {
  data,
  status,
  error,
  refresh
} = await useFetch<Mission[]>('/api/project-assignments', { default: () => [] })

const missions = computed(() => data.value ?? [])

const statusItems = PROJECT_STATUS_OPTIONS
const updateFormSchema = projectUpdateCreateSchema

interface UpdateFormState {
  status: ProjectStatus
  body: string
}

const states = reactive<Record<string, UpdateFormState>>({})
const pending = reactive<Record<string, boolean>>({})
const errors = reactive<Record<string, string | null>>({})

function formStateFor(mission: Mission): UpdateFormState {
  let current = states[mission.id]
  if (!current) {
    current = { status: mission.status, body: '' }
    states[mission.id] = current
  }
  return current
}

async function onSubmit(mission: Mission) {
  const state = formStateFor(mission)
  pending[mission.id] = true
  errors[mission.id] = null
  try {
    await $fetch(`/api/project-assignments/${mission.id}/updates`, {
      method: 'POST',
      body: { body: state.body, status: state.status }
    })
    state.body = ''
    toast.success('Retour publié')
    await refresh()
  } catch (err: unknown) {
    errors[mission.id] = readErrorMessage(err) ?? 'Impossible de publier le retour.'
  } finally {
    pending[mission.id] = false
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
