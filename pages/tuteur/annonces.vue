<script setup lang="ts">
import { announcementCreateSchema } from '~/shared/utils/announcements'

const { user } = useUserSession()

// --- Types ------------------------------------------------------------------
interface Person {
  id: string
  firstName: string
  lastName: string
}

interface TutorRecipient {
  id: string
  announcementId: string
  studentId: string
  readAt: string | null
  student: Person
}

interface TutorAnnouncement {
  id: string
  authorId: string
  title: string
  body: string
  pinned: boolean
  createdAt: string
  recipients: TutorRecipient[]
  readCount: number
  total: number
}

// --- Chargement -------------------------------------------------------------
const {
  data: tutorAnnouncementsData,
  refresh: refreshTutor
} = await useFetch<TutorAnnouncement[]>('/api/announcements', {
  default: () => []
})

// Apprenant suivi (sélecteur de la barre de navigation) : on ne garde que les
// annonces qui lui ont été adressées. Sans sélection, rien n'est filtré.
const { focus, focusName } = useLearnerFocus()

const tutorAnnouncements = computed<TutorAnnouncement[]>(() => {
  const all = tutorAnnouncementsData.value ?? []
  if (!focus.value) return all
  return all.filter((a) => a.recipients.some((r) => r.studentId === focus.value?.id))
})

// --- Learners pour la composition -------------------------------------------
interface Learner {
  id: string
  firstName: string
  lastName: string
  email: string
}

// Destinataires de la composition. La fonction renvoie toujours une string
// (contrainte de type useFetch).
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

// --- Composition ------------------------------------------------------------
const composeOpen = ref<boolean>(false)
const composePending = ref<boolean>(false)
const composeError = ref<string | null>(null)

const composeState = reactive<{
  title: string
  body: string
  recipientIds: string[]
  pinned: boolean
}>({
  title: '',
  body: '',
  recipientIds: [],
  pinned: false
})

function resetCompose(): void {
  composeState.title = ''
  composeState.body = ''
  composeState.recipientIds = []
  composeState.pinned = false
  composeError.value = null
}

function openCompose(): void {
  resetCompose()
  composeOpen.value = true
}

async function onComposeSubmit(): Promise<void> {
  composePending.value = true
  composeError.value = null
  try {
    await $fetch('/api/announcements', {
      method: 'POST',
      body: {
        title: composeState.title,
        body: composeState.body,
        recipientIds: composeState.recipientIds,
        pinned: composeState.pinned
      }
    })
    composeOpen.value = false
    resetCompose()
    await refreshTutor()
  } catch (err: unknown) {
    composeError.value
      = (err as { data?: { message?: string } })?.data?.message
        ?? 'Impossible de publier l\'annonce.'
  } finally {
    composePending.value = false
  }
}
</script>

<template>
  <div class="w-full px-6 py-10 space-y-6">
    <PageHeader
      title="Annonces"
      subtitle="Diffusez des consignes à vos alternants."
    >
      <template #actions>
        <Button @click="openCompose">
          <Icon name="i-lucide-plus" />
          Nouvelle annonce
        </Button>
      </template>
    </PageHeader>

    <div
      v-if="tutorAnnouncements.length === 0"
      class="rounded-lg border border-dashed border-[var(--ui-border)] text-[var(--ui-text-muted)] text-sm py-12 text-center"
    >
      {{ focusName ? `Aucune annonce adressée à ${focusName}.` : 'Aucune annonce publiée pour le moment.' }}
    </div>

    <div v-else class="space-y-4">
      <AnnouncementCard
        v-for="item in tutorAnnouncements"
        :key="item.id"
        :title="item.title"
        :body="item.body"
        :created-at="item.createdAt"
        :pinned="item.pinned"
        :read-info="`${item.readCount}/${item.total} lus`"
      />
    </div>

    <Dialog v-model:open="composeOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Nouvelle annonce</DialogTitle>
        </DialogHeader>
        <Form
          :state="composeState"
          :schema="announcementCreateSchema"
          class="space-y-4"
          @submit="onComposeSubmit"
        >
          <FormField label="Titre" name="title" required>
            <Input v-model="composeState.title" />
          </FormField>

          <FormField label="Contenu" name="body" required>
            <Textarea v-model="composeState.body" :rows="6" />
          </FormField>

          <FormField label="Destinataires" name="recipientIds" required>
            <SearchSelect
              v-model="composeState.recipientIds"
              multiple
              :items="learnerItems"
              placeholder="Sélectionner des alternants…"
            />
          </FormField>

          <FormField name="pinned">
            <label class="flex items-center gap-2 text-sm font-medium">
              <Checkbox v-model="composeState.pinned" /> Épingler l'annonce
            </label>
          </FormField>

          <Alert v-if="composeError" variant="destructive">
            <AlertTitle class="line-clamp-none">{{ composeError }}</AlertTitle>
          </Alert>

          <DialogFooter class="pt-2">
            <Button variant="ghost" @click="composeOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="composePending">
              Publier
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>
  </div>
</template>
