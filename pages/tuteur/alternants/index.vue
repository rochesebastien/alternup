<template>
  <div>
    <PageHeader
      title="Alternants et stagiaires"
      :subtitle="`${learners.length} ${learners.length > 1 ? 'personnes' : 'personne'} sous votre responsabilité.`"
    >
      <template #actions>
        <Button @click="openInvite">
          <Icon name="i-pixel-plus-solid" /> Ajouter
        </Button>
        <Button variant="outline" @click="openAdd">
          <Icon name="i-pixel-user-plus-solid" /> Attribution
        </Button>
      </template>
    </PageHeader>

    <Alert v-if="error" variant="destructive" class="app-alert">
      <AlertTitle class="line-clamp-none">{{ error.statusMessage ?? 'Erreur de chargement' }}</AlertTitle>
      <AlertDescription v-if="errorDetail(error)">{{ errorDetail(error) }}</AlertDescription>
    </Alert>

    <EmptyState
      v-if="!learners.length"
      class="border-t-0 border-b"
      text="Aucun alternant sous votre responsabilité pour le moment."
      icon="graduation-cap"
    />
    <template v-else>
      <div class="app-tabs">
        <button
          v-for="item in filters"
          :key="item.value"
          type="button"
          class="app-tab"
          :class="{ on: filter === item.value }"
          :aria-pressed="filter === item.value"
          @click="filter = item.value"
        >
          {{ item.label }} <span class="font-normal text-muted">{{ item.count }}</span>
        </button>
        <span class="flex-1" />
        <button
          v-for="tab in viewTabs"
          :key="tab.value"
          type="button"
          class="grid w-13 shrink-0 place-items-center border-l focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
          :class="viewMode === tab.value ? 'bg-muted' : 'text-muted hover:bg-muted'"
          :aria-label="tab.label"
          :aria-pressed="viewMode === tab.value"
          @click="viewMode = tab.value"
        >
          <Icon :name="tab.icon" class="size-[18px]" />
        </button>
      </div>

      <EmptyState v-if="!shown.length" class="border-t-0 border-b" text="Personne dans ce filtre." icon="check-box" />

      <!-- Vue cellules (par défaut) : adaptée aux petits effectifs d'un tuteur. -->
      <div v-else-if="viewMode === 'cards'" class="app-cells sm:grid-cols-2 xl:grid-cols-3">
        <!-- Toute la cellule ouvre la fiche (lien étiré) ; « Retirer » passe au-dessus. -->
        <div
          v-for="learner in shown"
          :key="learner.id"
          class="app-x relative flex flex-col pt-7 pb-5 transition-colors hover:bg-muted"
        >
          <div class="flex items-start justify-between gap-3">
            <UserAvatar :person="learner" size="lg" />
            <RiskBadge
              v-if="riskOf(learner.id)"
              :level="riskOf(learner.id)!.level"
              :score="riskOf(learner.id)!.score"
            />
          </div>
          <h2 class="mt-8 text-2xl leading-tight font-medium">
            <NuxtLink
              :to="`/tuteur/alternants/${learner.id}`"
              class="outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
            >
              {{ learner.firstName }} {{ learner.lastName }}
            </NuxtLink>
          </h2>
          <p class="mt-1 mb-4 line-clamp-2 text-base text-muted">{{ situationOf(learner) }}</p>
          <div class="mt-auto flex min-h-13 items-center justify-between gap-3 border-t pt-3 text-[15px] text-muted">
            <p class="flex flex-wrap gap-x-6 gap-y-1">
              <span v-if="learner.avgGrade !== null">
                <strong class="font-semibold text-[var(--ui-text)]">{{ learner.avgGrade.toLocaleString('fr-FR') }}</strong> de moyenne
              </span>
              <span v-if="learner.attendanceRate !== null">
                <strong class="font-semibold text-[var(--ui-text)]">{{ learner.attendanceRate }} %</strong> de présence
              </span>
              <span v-if="learner.avgGrade === null && learner.attendanceRate === null">Ni note ni présence pointée</span>
            </p>
            <Tooltip>
              <TooltipTrigger as-child>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  class="relative z-10 -mr-2 text-muted"
                  :aria-label="`Retirer ${learner.firstName} ${learner.lastName}`"
                  @click="openRemove(learner)"
                >
                  <Icon name="i-pixel-trash-solid" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Retirer de mon suivi</TooltipContent>
            </Tooltip>
          </div>
        </div>
      </div>

      <!-- Vue tableau -->
      <Table v-else class="border-b">
        <TableHeader>
          <TableRow class="hover:bg-transparent">
            <TableHead>Nom</TableHead>
            <TableHead>Rôle</TableHead>
            <TableHead>Risque</TableHead>
            <TableHead>Moyenne</TableHead>
            <TableHead>Présence</TableHead>
            <TableHead>Ajouté le</TableHead>
            <TableHead><span class="sr-only">Actions</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-for="learner in shown" :key="learner.id">
            <TableCell>
              <NuxtLink
                :to="`/tuteur/alternants/${learner.id}`"
                class="text-base font-medium hover:underline hover:underline-offset-4"
              >
                {{ learner.firstName }} {{ learner.lastName }}
              </NuxtLink>
              <span class="block text-muted">{{ learner.email }}</span>
            </TableCell>
            <TableCell>{{ learner.role }}</TableCell>
            <TableCell>
              <RiskBadge
                v-if="riskOf(learner.id)"
                :level="riskOf(learner.id)!.level"
                :score="riskOf(learner.id)!.score"
              />
              <span v-else class="text-muted">-</span>
            </TableCell>
            <TableCell>{{ learner.avgGrade?.toLocaleString('fr-FR') ?? '-' }}</TableCell>
            <TableCell>{{ learner.attendanceRate === null ? '-' : `${learner.attendanceRate} %` }}</TableCell>
            <TableCell class="text-muted">{{ formatDay(learner.addedAt) }}</TableCell>
            <TableCell class="text-right">
              <Tooltip>
                <TooltipTrigger as-child>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    :aria-label="`Retirer ${learner.firstName} ${learner.lastName}`"
                    @click="openRemove(learner)"
                  >
                    <Icon name="i-pixel-trash-solid" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Retirer de mon suivi</TooltipContent>
              </Tooltip>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </template>

    <!-- Suivi des invitations : qui a accepté, qui est en attente, qui a expiré. -->
    <AppSection v-if="invitations.length" title="Invitations">
      <div v-for="inv in invitations" :key="inv.id" class="app-row flex-wrap justify-between">
        <div class="min-w-0">
          <p class="truncate text-base font-medium">
            {{ inv.firstName || inv.lastName ? `${inv.firstName ?? ''} ${inv.lastName ?? ''}`.trim() : inv.email }}
          </p>
          <p class="truncate text-[15px] text-muted">
            {{ inv.email }}, {{ inv.role }}, créée le {{ formatDay(inv.createdAt) }}
          </p>
        </div>

        <div class="flex shrink-0 items-center gap-2">
          <Badge v-if="statusOf(inv) === 'accepted'" variant="success">
            Acceptée le {{ formatDay(inv.acceptedAt!) }}
          </Badge>
          <Badge v-else-if="statusOf(inv) === 'pending'" variant="warning">
            Expire le {{ formatDay(inv.expiresAt) }}
          </Badge>
          <Badge v-else>Expirée</Badge>

          <Tooltip v-if="statusOf(inv) === 'pending'">
            <TooltipTrigger as-child>
              <Button
                variant="ghost"
                size="icon-sm"
                :aria-label="`Copier le lien d'invitation de ${inv.email}`"
                @click="copyLink(inv.inviteUrl)"
              >
                <Icon name="i-pixel-copy-solid" />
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
                <Icon name="i-pixel-times-solid" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {{ statusOf(inv) === 'pending' ? 'Révoquer le lien' : 'Supprimer du suivi' }}
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </AppSection>

    <button type="button" class="group relative block w-full overflow-hidden border-b text-left" @click="openInvite">
      <PixelMosaic :seed="12" tone="grey" :cols="56" :rows="8" />
      <span class="app-x relative block py-12">
        <span class="inline-flex items-center gap-4 font-display text-2xl font-medium tracking-[-0.025em]">
          Ajoutez un alternant à votre équipe
          <i class="px-ic px-ic--next text-base transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </span>
        <span class="mt-1.5 block text-base text-muted">Envoyez-lui un lien pour créer son compte.</span>
      </span>
    </button>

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
            <Icon name="i-pixel-link-solid" />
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
                    <Icon name="i-pixel-copy-solid" />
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
              <Icon name="i-pixel-link-solid" /> Générer le lien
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
import { formatDay } from '~/shared/utils/dates'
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
  avgGrade: number | null
  attendanceRate: number | null
}

const { user } = useUserSession()

const tutorId = computed(() => user.value?.id)

const {
  data,
  error,
  refresh
} = await useFetch<Learner[]>(
  () => `/api/tutors/${tutorId.value}/learners`,
  { default: () => [], immediate: !!tutorId.value }
)

const learners = computed(() => data.value ?? [])

// Bascule cellules / tableau, cellules par défaut : un tuteur suit peu de personnes.
type ViewMode = 'cards' | 'table'

const viewMode = ref<ViewMode>('cards')
const viewTabs: { value: ViewMode; icon: string; label: string }[] = [
  { value: 'cards', icon: 'i-pixel-grid-solid', label: 'Vue en cellules' },
  { value: 'table', icon: 'i-pixel-table-solid', label: 'Vue tableau' }
]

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

/** « Alternant, 2 absences non excusées… » : le rôle, puis le premier signal. */
function situationOf(learner: Learner): string {
  const reason = riskOf(learner.id)?.reasons[0]
  if (!reason) return learner.role
  return `${learner.role}, ${reason.charAt(0).toLowerCase()}${reason.slice(1)}`
}

// ─── Filtre par niveau de risque ────────────────────────────────────────────
type RiskFilter = 'all' | RiskEntry['level']
const filter = ref<RiskFilter>('all')

const levelOf = (learner: Learner) => riskOf(learner.id)?.level ?? 'ok'
const matches = (learner: Learner, value: RiskFilter) => value === 'all' || levelOf(learner) === value

const filters = computed(() =>
  ([['all', 'Tous'], ['alerte', 'Alerte'], ['vigilance', 'Vigilance'], ['ok', 'Aucun signal']] as [RiskFilter, string][])
    .map(([value, label]) => ({ value, label, count: learners.value.filter((l) => matches(l, value)).length }))
)
const shown = computed(() => learners.value.filter((l) => matches(l, filter.value)))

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
