<template>
  <div class="w-full px-6 py-10 space-y-6">
    <PageHeader
      title="Alternants & stagiaires"
      :subtitle="`${learners.length} ${learners.length > 1 ? 'personnes' : 'personne'} sous votre responsabilité`"
    >
      <template #actions>
        <div class="flex flex-wrap items-center gap-2">
          <Tabs :model-value="viewMode" @update:model-value="viewMode = $event as ViewMode">
            <TabsList class="h-8" aria-label="Mode d'affichage">
              <TabsTrigger
                v-for="tab in viewTabs"
                :key="tab.value"
                :value="tab.value"
                :aria-label="tab.label"
                class="px-3 text-xs"
              >
                <Icon :name="tab.icon" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="outline" @click="openAdd">
            <Icon name="i-lucide-user-plus" /> Attribution
          </Button>
          <Button @click="openInvite">
            <Icon name="i-lucide-plus" /> Ajouter
          </Button>
        </div>
      </template>
    </PageHeader>

    <Alert v-if="error" variant="destructive">
      <AlertTitle class="line-clamp-none">{{ error.statusMessage ?? 'Erreur de chargement' }}</AlertTitle>
      <AlertDescription v-if="errorDetail(error)">{{ errorDetail(error) }}</AlertDescription>
    </Alert>

    <!-- Vue cards (par défaut) : adaptée aux petits effectifs d'un tuteur. -->
    <div v-if="viewMode === 'cards'">
      <div
        v-if="learners.length === 0"
        class="rounded-lg border border-dashed border-[var(--ui-border)] p-10 text-center text-sm text-[var(--ui-text-muted)]"
      >
        Aucun alternant sous votre responsabilité pour le moment.
      </div>
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <div
          v-for="learner in learners"
          :key="learner.id"
          class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-5 flex flex-col gap-4 transition-colors hover:border-[var(--ui-border-accented)]"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              <div
                class="size-10 shrink-0 rounded-full bg-[var(--ui-bg-accented)] flex items-center justify-center text-sm font-semibold text-[var(--ui-text)]"
                aria-hidden="true"
              >
                {{ initialsOf(learner) }}
              </div>
              <div class="min-w-0">
                <NuxtLink
                  :to="`/tuteur/alternants/${learner.id}`"
                  class="block font-medium text-[var(--ui-text)] truncate hover:underline underline-offset-4"
                >
                  {{ learner.firstName }} {{ learner.lastName }}
                </NuxtLink>
                <p class="text-sm text-[var(--ui-text-muted)] truncate">{{ learner.email }}</p>
              </div>
            </div>
            <Tooltip>
              <TooltipTrigger as-child>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  :aria-label="`Retirer ${learner.firstName} ${learner.lastName}`"
                  @click="openRemove(learner)"
                >
                  <Icon name="i-lucide-trash-2" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Retirer de mon suivi</TooltipContent>
            </Tooltip>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 mt-auto">
            <div class="flex flex-wrap items-center gap-2">
              <Badge>
                {{ learner.role }}
              </Badge>
              <RiskBadge
                v-if="riskOf(learner.id)"
                :level="riskOf(learner.id)!.level"
                :score="riskOf(learner.id)!.score"
              />
            </div>
            <span class="text-xs text-[var(--ui-text-dimmed)]">
              Ajouté le {{ formatDate(learner.addedAt) }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Vue tableau -->
    <div v-else class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] overflow-hidden">
      <Table>
        <!-- Chargement : filet animé sous l'en-tête, la liste reste affichée. -->
        <TableHeader
          :class="status === 'pending' && 'relative after:absolute after:inset-x-0 after:bottom-0 after:h-px after:animate-pulse after:bg-[var(--ui-primary)]'"
        >
          <TableRow class="border-[var(--ui-border-accented)] hover:bg-transparent">
            <TableHead class="h-11 px-4">Nom</TableHead>
            <TableHead class="h-11 px-4">Email</TableHead>
            <TableHead class="h-11 px-4">Rôle</TableHead>
            <TableHead class="h-11 px-4">Risque</TableHead>
            <TableHead class="h-11 px-4">Ajouté le</TableHead>
            <TableHead class="h-11 px-4" />
          </TableRow>
        </TableHeader>
        <TableBody>
          <!-- Survol de ligne (celui de `TableRow`, neutralisé sur l'en-tête) pour
               relier visuellement une personne à ses actions de fin de ligne. -->
          <TableRow v-for="learner in learners" :key="learner.id">
            <TableCell class="p-4">
              <NuxtLink
                :to="`/tuteur/alternants/${learner.id}`"
                class="font-medium text-[var(--ui-text)] hover:underline underline-offset-4"
              >
                {{ learner.firstName }} {{ learner.lastName }}
              </NuxtLink>
            </TableCell>
            <TableCell class="p-4 text-[var(--ui-text-muted)]">
              {{ learner.email }}
            </TableCell>
            <TableCell class="p-4">
              <Badge>
                {{ learner.role }}
              </Badge>
            </TableCell>
            <TableCell class="p-4">
              <RiskBadge
                v-if="riskOf(learner.id)"
                :level="riskOf(learner.id)!.level"
                :score="riskOf(learner.id)!.score"
              />
              <span v-else class="text-sm text-[var(--ui-text-muted)]">-</span>
            </TableCell>
            <TableCell class="p-4">
              <span class="text-sm text-[var(--ui-text-muted)]">{{ formatDate(learner.addedAt) }}</span>
            </TableCell>
            <TableCell class="p-4">
              <Tooltip>
                <TooltipTrigger as-child>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    :aria-label="`Retirer ${learner.firstName} ${learner.lastName}`"
                    @click="openRemove(learner)"
                  >
                    <Icon name="i-lucide-trash-2" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Retirer de mon suivi</TooltipContent>
              </Tooltip>
            </TableCell>
          </TableRow>
          <TableEmpty v-if="learners.length === 0" :colspan="6" class="text-muted-foreground">
            Aucun alternant sous votre responsabilité pour le moment.
          </TableEmpty>
        </TableBody>
      </Table>
    </div>

    <!-- Suivi des invitations : qui a accepté, qui est en attente, qui a expiré. -->
    <section v-if="invitations.length" class="space-y-3">
      <h2 class="text-sm font-semibold text-[var(--ui-text)]">Invitations</h2>
      <div class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] divide-y divide-[var(--ui-border)]">
        <div
          v-for="inv in invitations"
          :key="inv.id"
          class="p-4 flex items-center justify-between gap-4 flex-wrap"
        >
          <div class="min-w-0">
            <p class="text-sm font-medium text-[var(--ui-text)] truncate">
              {{ inv.firstName || inv.lastName ? `${inv.firstName ?? ''} ${inv.lastName ?? ''}`.trim() : inv.email }}
            </p>
            <p class="text-xs text-[var(--ui-text-muted)] truncate">
              {{ inv.email }} · {{ inv.role }} · Créée le {{ formatDate(inv.createdAt) }}
            </p>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <Badge v-if="statusOf(inv) === 'accepted'" variant="success">
              <Icon name="i-lucide-user-check" />
              Acceptée le {{ formatDate(inv.acceptedAt!) }}
            </Badge>
            <Badge v-else-if="statusOf(inv) === 'pending'" variant="warning">
              <Icon name="i-lucide-clock" />
              En attente — expire le {{ formatDate(inv.expiresAt) }}
            </Badge>
            <Badge v-else>
              <Icon name="i-lucide-clock-alert" />
              Expirée
            </Badge>

            <Tooltip v-if="statusOf(inv) === 'pending'">
              <TooltipTrigger as-child>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  :aria-label="`Copier le lien d'invitation de ${inv.email}`"
                  @click="copyLink(inv.inviteUrl)"
                >
                  <Icon name="i-lucide-copy" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Copier le lien</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger as-child>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  :aria-label="`Supprimer l'invitation de ${inv.email}`"
                  @click="deleteInvitation(inv)"
                >
                  <Icon name="i-lucide-x" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {{ statusOf(inv) === 'pending' ? 'Révoquer le lien' : 'Supprimer du suivi' }}
              </TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>
    </section>

    <!-- Attribution : rattacher un compte apprenant existant à son réseau. -->
    <Dialog v-model:open="addOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Attribuer un alternant ou stagiaire</DialogTitle>
        </DialogHeader>
        <Form
          :state="addState"
          :schema="addLearnerSchema"
          class="space-y-4"
          @submit="onAddSubmit"
        >
          <FormField label="Alternant ou stagiaire" name="userId" required>
            <!-- La recherche porte sur le nom et l'email (libellé + description). -->
            <SearchSelect
              v-model="addState.userId"
              :items="availableItems"
              :loading="availableStatus === 'pending'"
              search-placeholder="Rechercher un nom ou un email…"
              placeholder="Sélectionner une personne…"
              :empty-text="availableItems.length
                ? 'Aucun résultat pour cette recherche'
                : 'Aucun alternant ou stagiaire disponible'"
            />
          </FormField>

          <p class="text-xs text-[var(--ui-text-muted)]">
            Seuls les comptes existants avec le rôle Alternant ou Stagiaire, pas encore
            sous votre responsabilité, sont proposés.
          </p>

          <Alert v-if="addError" variant="destructive">
            <AlertTitle class="line-clamp-none">{{ addError }}</AlertTitle>
          </Alert>

          <DialogFooter class="pt-2">
            <Button variant="ghost" @click="addOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="addPending">
              Attribuer
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>

    <!-- Ajouter : onboarding par invitation — un lien d'inscription est envoyé
         par email, le compte créé est rattaché automatiquement au tuteur. -->
    <Dialog v-model:open="inviteOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Inviter un alternant ou stagiaire</DialogTitle>
        </DialogHeader>
        <div v-if="inviteResult" class="space-y-4">
          <Alert variant="success">
            <Icon name="i-lucide-link" />
            <AlertTitle class="line-clamp-none">Lien d'invitation généré pour {{ inviteResult.email }}</AlertTitle>
            <AlertDescription>
              Transmettez ce lien à la personne : il est valable 7 jours. La section « Invitations » vous indiquera quand elle l'aura accepté.
            </AlertDescription>
          </Alert>

          <FormField label="Lien d'invitation">
            <div class="flex gap-2">
              <Input :model-value="inviteResult.inviteUrl" readonly class="font-mono" />
              <Tooltip>
                <TooltipTrigger as-child>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label="Copier le lien d'invitation"
                    @click="copyLink(inviteResult.inviteUrl)"
                  >
                    <Icon name="i-lucide-copy" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Copier le lien</TooltipContent>
              </Tooltip>
            </div>
          </FormField>

          <DialogFooter class="pt-2">
            <Button @click="inviteOpen = false">
              Terminer
            </Button>
          </DialogFooter>
        </div>

        <Form
          v-else
          :state="inviteState"
          :schema="invitationCreateSchema"
          class="space-y-4"
          @submit="onInviteSubmit"
        >
          <FormField label="Email" name="email" required>
            <Input
              v-model="inviteState.email"
              type="email"
              placeholder="prenom.nom@exemple.com"
            />
          </FormField>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <FormField label="Prénom" name="firstName">
              <Input v-model="inviteState.firstName" />
            </FormField>
            <FormField label="Nom" name="lastName">
              <Input v-model="inviteState.lastName" />
            </FormField>
          </div>

          <FormField label="Rôle" name="role" required>
            <Select
              :model-value="inviteState.role"
              @update:model-value="inviteState.role = $event as InviteForm['role']"
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in inviteRoleItems" :key="item.value" :value="item.value">
                  {{ item.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <p class="text-xs text-[var(--ui-text-muted)]">
            Un lien d'inscription pré-rempli, valable 7 jours, sera généré : transmettez-le
            à la personne. À la création de son compte, elle sera automatiquement placée
            sous votre responsabilité.
          </p>

          <Alert v-if="inviteError" variant="destructive">
            <AlertTitle class="line-clamp-none">{{ inviteError }}</AlertTitle>
          </Alert>

          <DialogFooter class="pt-2">
            <Button variant="ghost" @click="inviteOpen = false">
              Annuler
            </Button>
            <Button type="submit" :loading="invitePending">
              <Icon name="i-lucide-link" /> Générer le lien
            </Button>
          </DialogFooter>
        </Form>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="removeOpen">
      <DialogContent :aria-describedby="undefined">
        <DialogHeader>
          <DialogTitle>Retirer cet alternant ou stagiaire ?</DialogTitle>
        </DialogHeader>
        <p class="text-sm text-[var(--ui-text-muted)]">
          Vous êtes sur le point de retirer
          <span class="font-semibold">
            {{ pendingRemove?.firstName }} {{ pendingRemove?.lastName }}
          </span>
          de votre suivi. Cette action n'affecte pas le compte de la personne.
        </p>

        <Alert v-if="removeError" variant="destructive">
          <AlertTitle class="line-clamp-none">{{ removeError }}</AlertTitle>
        </Alert>

        <DialogFooter class="mt-2">
          <Button variant="ghost" @click="removeOpen = false">
            Annuler
          </Button>
          <Button variant="destructive" :loading="removePending" @click="confirmRemove">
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
import {
  invitationCreateSchema,
  invitationStatus,
  type InvitationStatus,
  type TutorInvitation
} from '~/shared/utils/invitations'

interface Learner {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'Alternant' | 'Stagiaire'
  addedAt: string
}

const { user } = useUserSession()

const tutorId = computed(() => user.value?.id)

const {
  data,
  status,
  error,
  refresh
} = await useFetch<Learner[]>(
  () => `/api/tutors/${tutorId.value}/learners`,
  { default: () => [], immediate: !!tutorId.value }
)

const learners = computed(() => data.value ?? [])

// Bascule cards / tableau — cards par défaut : un tuteur suit peu de personnes.
type ViewMode = 'cards' | 'table'

const viewMode = ref<ViewMode>('cards')
const viewTabs: { value: ViewMode; icon: string; label: string }[] = [
  { value: 'cards', icon: 'i-lucide-layout-grid', label: 'Vue cartes' },
  { value: 'table', icon: 'i-lucide-table', label: 'Vue tableau' }
]

function initialsOf(learner: { firstName: string; lastName: string }): string {
  return `${learner.firstName[0] ?? ''}${learner.lastName[0] ?? ''}`.toUpperCase()
}

interface RiskEntry {
  student: { id: string; firstName: string; lastName: string }
  score: number
  level: 'ok' | 'vigilance' | 'alerte'
  reasons: string[]
}

const { data: riskData, refresh: refreshRisk } = await useFetch<RiskEntry[]>(
  '/api/dashboard/risk',
  { default: () => [] }
)

const riskByStudent = computed(
  () => new Map((riskData.value ?? []).map((entry) => [entry.student.id, entry]))
)

function riskOf(studentId: string): RiskEntry | undefined {
  return riskByStudent.value.get(studentId)
}

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric'
})

function formatDate(value: string): string {
  return dateFormatter.format(new Date(value))
}

function errorDetail(err: { data?: { statusMessage?: string }; message?: string }): string | undefined {
  return err.data?.statusMessage || err.message
}

// --- Ajout : sélection parmi les comptes rattachables ------------------------
interface AvailableLearner {
  id: string
  firstName: string
  lastName: string
  email: string
  role: 'Alternant' | 'Stagiaire'
}

const {
  data: availableData,
  status: availableStatus,
  refresh: refreshAvailable
} = await useFetch<AvailableLearner[]>(
  () => `/api/tutors/${tutorId.value}/learners/available`,
  { default: () => [], immediate: !!tutorId.value }
)

// Le nom porte la recherche, l'email lève l'ambiguïté entre homonymes.
const availableItems = computed(() =>
  (availableData.value ?? []).map((u) => ({
    label: `${u.firstName} ${u.lastName}`,
    description: u.email,
    value: u.id
  }))
)

const addLearnerSchema = z.object({
  userId: z.guid('Sélectionnez un alternant ou un stagiaire.')
})

type AddLearnerForm = { userId?: string }

const addOpen = ref(false)
const addState = reactive<AddLearnerForm>({ userId: undefined })
const addPending = ref(false)
const addError = ref<string | null>(null)

function openAdd() {
  addState.userId = undefined
  addError.value = null
  addOpen.value = true
  refreshAvailable()
}

async function onAddSubmit() {
  if (!tutorId.value || !addState.userId) return
  addPending.value = true
  addError.value = null
  const selected = availableItems.value.find((item) => item.value === addState.userId)
  try {
    await $fetch(`/api/tutors/${tutorId.value}/learners`, {
      method: 'POST',
      body: { userId: addState.userId }
    })
    addOpen.value = false
    await Promise.all([refresh(), refreshRisk(), refreshAvailable()])
    toast.success('Personne ajoutée', {
      description: `${selected?.label ?? 'Cette personne'} est désormais sous votre responsabilité.`
    })
  } catch (err: unknown) {
    addError.value = readErrorMessage(err) ?? 'Impossible d\'ajouter cette personne.'
  } finally {
    addPending.value = false
  }
}

// --- Ajouter : onboarding par lien d'invitation -------------------------------
interface InviteResult {
  id: string
  email: string
  inviteUrl: string
  expiresAt: string
}

const { data: invitationsData, refresh: refreshInvitations } = await useFetch<TutorInvitation[]>(
  '/api/invitations',
  { default: () => [] }
)
const invitations = computed(() => invitationsData.value ?? [])

function statusOf(inv: TutorInvitation): InvitationStatus {
  return invitationStatus(inv)
}

async function deleteInvitation(inv: TutorInvitation) {
  try {
    await $fetch(`/api/invitations/${inv.id}`, { method: 'DELETE' })
    await refreshInvitations()
    toast.success(statusOf(inv) === 'pending' ? 'Invitation révoquée' : 'Invitation supprimée du suivi')
  } catch (err: unknown) {
    toast.error(readErrorMessage(err) ?? 'Impossible de supprimer cette invitation.')
  }
}

type InviteForm = {
  email: string
  firstName: string
  lastName: string
  role: 'Alternant' | 'Stagiaire'
}

const inviteRoleItems = [
  { label: 'Stagiaire', value: 'Stagiaire' },
  { label: 'Alternant', value: 'Alternant' }
]

const inviteOpen = ref(false)
const inviteState = reactive<InviteForm>({
  email: '',
  firstName: '',
  lastName: '',
  role: 'Stagiaire'
})
const invitePending = ref(false)
const inviteError = ref<string | null>(null)
const inviteResult = ref<InviteResult | null>(null)

function openInvite() {
  inviteState.email = ''
  inviteState.firstName = ''
  inviteState.lastName = ''
  inviteState.role = 'Stagiaire'
  inviteError.value = null
  inviteResult.value = null
  inviteOpen.value = true
}

async function onInviteSubmit() {
  invitePending.value = true
  inviteError.value = null
  try {
    inviteResult.value = await $fetch<InviteResult>('/api/invitations', {
      method: 'POST',
      body: {
        email: inviteState.email,
        firstName: inviteState.firstName || undefined,
        lastName: inviteState.lastName || undefined,
        role: inviteState.role
      }
    })
    await refreshInvitations()
  } catch (err: unknown) {
    inviteError.value = readErrorMessage(err) ?? 'Impossible d\'envoyer l\'invitation.'
  } finally {
    invitePending.value = false
  }
}

async function copyLink(url: string) {
  await navigator.clipboard.writeText(url)
  toast.success('Lien copié')
}

const removeOpen = ref(false)
const pendingRemove = ref<Learner | null>(null)
const removePending = ref(false)
const removeError = ref<string | null>(null)

function openRemove(learner: Learner) {
  pendingRemove.value = learner
  removeError.value = null
  removeOpen.value = true
}

async function confirmRemove() {
  if (!tutorId.value || !pendingRemove.value) return
  removePending.value = true
  removeError.value = null
  const target = pendingRemove.value
  try {
    await $fetch(
      `/api/tutors/${tutorId.value}/learners/${target.id}`,
      { method: 'DELETE' }
    )
    removeOpen.value = false
    await Promise.all([refresh(), refreshRisk(), refreshAvailable()])
    toast.success('Personne retirée', {
      description: `${target.firstName} ${target.lastName} n'est plus sous votre responsabilité.`
    })
  } catch (err: unknown) {
    removeError.value = readErrorMessage(err) ?? 'Impossible de retirer cette personne.'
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
