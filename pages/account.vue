<template>
  <div class="w-full max-w-3xl mx-auto px-6 py-10 space-y-6">
    <PageHeader title="Mon compte" subtitle="Informations de votre profil Alternup." />

    <!-- Identité : lecture + édition du prénom / nom -->
    <section
      v-if="user"
      class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-6 space-y-5"
    >
      <div class="flex items-start justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <span
            class="size-11 shrink-0 rounded-full bg-[var(--ui-bg-accented)] text-[var(--ui-text)] text-sm font-semibold flex items-center justify-center"
          >
            {{ initials }}
          </span>
          <div class="min-w-0">
            <p class="text-base font-semibold text-[var(--ui-text)] truncate">
              {{ user.firstName }} {{ user.lastName }}
            </p>
            <p class="text-sm text-[var(--ui-text-muted)] truncate">{{ user.email }}</p>
          </div>
        </div>
        <Button
          v-if="!editing"
          variant="outline"
          size="sm"
          @click="openEdit"
        >
          <Icon name="i-lucide-pencil" />
          Modifier
        </Button>
      </div>

      <!-- Lecture -->
      <dl v-if="!editing" class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
        <div>
          <dt class="text-xs font-pixel uppercase tracking-[0.04em] text-[var(--ui-text-dimmed)]">Prénom</dt>
          <dd class="mt-1 text-sm text-[var(--ui-text)]">{{ user.firstName }}</dd>
        </div>
        <div>
          <dt class="text-xs font-pixel uppercase tracking-[0.04em] text-[var(--ui-text-dimmed)]">Nom</dt>
          <dd class="mt-1 text-sm text-[var(--ui-text)]">{{ user.lastName }}</dd>
        </div>
        <div>
          <dt class="text-xs font-pixel uppercase tracking-[0.04em] text-[var(--ui-text-dimmed)]">Email</dt>
          <dd class="mt-1 text-sm text-[var(--ui-text)]">{{ user.email }}</dd>
        </div>
        <div>
          <dt class="text-xs font-pixel uppercase tracking-[0.04em] text-[var(--ui-text-dimmed)]">Rôle</dt>
          <dd class="mt-1 text-sm text-[var(--ui-text)]">{{ roleLabel }}</dd>
        </div>
      </dl>

      <!-- Édition -->
      <Form
        v-else
        :state="profileState"
        :schema="accountProfileUpdateSchema"
        class="space-y-4"
        @submit="onProfileSubmit"
      >
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Prénom" name="firstName" required>
            <Input v-model="profileState.firstName" autocomplete="given-name" />
          </FormField>
          <FormField label="Nom" name="lastName" required>
            <Input v-model="profileState.lastName" autocomplete="family-name" />
          </FormField>
        </div>

        <p class="text-xs text-[var(--ui-text-muted)]">
          L'adresse e-mail et le rôle ne sont pas modifiables ici : contactez votre tuteur si
          l'un des deux est incorrect.
        </p>

        <Alert v-if="profileError" variant="destructive">
          <Icon name="i-lucide-triangle-alert" />
          <AlertTitle class="line-clamp-none">{{ profileError }}</AlertTitle>
        </Alert>

        <div class="flex justify-end gap-2">
          <Button variant="ghost" @click="editing = false">Annuler</Button>
          <Button type="submit" :loading="profilePending">
            <Icon name="i-lucide-check" />
            Enregistrer
          </Button>
        </div>
      </Form>
    </section>

    <!-- Parcours : réponses au questionnaire de bienvenue (/onboarding) -->
    <section
      v-if="user"
      class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-6 space-y-5"
    >
      <div class="flex items-start justify-between gap-4">
        <div class="flex-1 min-w-0">
          <h2 class="text-base font-semibold text-[var(--ui-text)]">Mon parcours</h2>
          <p class="text-sm text-[var(--ui-text-muted)] mt-1">
            {{
              user.role === Role.Tutor
                ? 'Votre rôle, votre organisation et vos attentes, tels que renseignés à votre arrivée.'
                : 'Votre formation, votre entreprise et vos attentes, tels que renseignés à votre arrivée.'
            }}
          </p>
        </div>
        <Button variant="outline" size="sm" to="/onboarding?again=1">
          <Icon :name="parcours.length ? 'i-lucide-pencil' : 'i-lucide-sparkles'" />
          {{ parcours.length ? 'Modifier' : 'Répondre' }}
        </Button>
      </div>

      <dl v-if="parcours.length" class="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
        <div v-for="row in parcours" :key="row.label">
          <dt class="text-xs font-pixel uppercase tracking-[0.04em] text-[var(--ui-text-dimmed)]">{{ row.label }}</dt>
          <dd class="mt-1 text-sm text-[var(--ui-text)]">{{ row.value }}</dd>
        </div>
      </dl>
      <p v-else class="text-sm text-[var(--ui-text-muted)]">
        Vous n'avez pas encore répondu au questionnaire de bienvenue. Deux minutes suffisent.
      </p>
    </section>

    <!-- Mot de passe -->
    <section class="rounded-lg border border-[var(--ui-border)] bg-[var(--ui-bg-elevated)] p-6 space-y-5">
      <div class="flex items-start justify-between gap-4">
        <div class="flex-1 min-w-0">
          <h2 class="text-base font-semibold text-[var(--ui-text)]">Mot de passe</h2>
          <p class="text-sm text-[var(--ui-text-muted)] mt-1">
            {{ MIN_PASSWORD_LENGTH }} caractères minimum. Votre mot de passe actuel est demandé
            pour confirmer le changement.
          </p>
        </div>
        <Button
          v-if="!changingPassword"
          variant="outline"
          size="sm"
          @click="openPassword"
        >
          <Icon name="i-lucide-key-round" />
          Changer
        </Button>
      </div>

      <Form
        v-if="changingPassword"
        :state="passwordState"
        :schema="accountPasswordUpdateSchema"
        class="space-y-4"
        @submit="onPasswordSubmit"
      >
        <FormField label="Mot de passe actuel" name="currentPassword" required>
          <Input
            v-model="passwordState.currentPassword"
            type="password"
            autocomplete="current-password"
          />
        </FormField>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Nouveau mot de passe" name="newPassword" required>
            <Input
              v-model="passwordState.newPassword"
              type="password"
              autocomplete="new-password"
            />
          </FormField>
          <FormField label="Confirmer le nouveau mot de passe" name="confirmPassword" required>
            <Input
              v-model="passwordState.confirmPassword"
              type="password"
              autocomplete="new-password"
            />
          </FormField>
        </div>

        <Alert v-if="passwordError" variant="destructive">
          <Icon name="i-lucide-triangle-alert" />
          <AlertTitle class="line-clamp-none">{{ passwordError }}</AlertTitle>
        </Alert>

        <div class="flex justify-end gap-2">
          <Button variant="ghost" @click="changingPassword = false">Annuler</Button>
          <Button type="submit" :loading="passwordPending">
            <Icon name="i-lucide-check" />
            Mettre à jour
          </Button>
        </div>
      </Form>
    </section>
  </div>
</template>

<script setup lang="ts">
import { toast } from 'vue-sonner'
import { Role } from '~/shared/utils/enums'
import {
  MIN_PASSWORD_LENGTH,
  accountPasswordUpdateSchema,
  accountProfileUpdateSchema
} from '~/shared/utils/account'
import { onboardingSummary, type OnboardingProfileView } from '~/shared/utils/onboarding'

const { user, fetch: refreshSession } = useUserSession()

const ROLE_LABELS: Record<string, string> = {
  [Role.Tutor]: 'Tuteur',
  [Role.Alternant]: 'Alternant',
  [Role.Stagiaire]: 'Stagiaire'
}
const roleLabel = computed(() => (user.value ? ROLE_LABELS[user.value.role] ?? user.value.role : ''))

const initials = computed(() =>
  user.value
    ? `${user.value.firstName.charAt(0)}${user.value.lastName.charAt(0)}`.toUpperCase()
    : ''
)

// --- Parcours (questionnaire de bienvenue) ---------------------------------
const { data: onboarding } = await useFetch<OnboardingProfileView | null>('/api/onboarding', {
  default: () => null
})
const parcours = computed(() =>
  user.value && onboarding.value ? onboardingSummary(user.value.role, onboarding.value) : []
)

// --- Identité ---------------------------------------------------------------
const editing = ref(false)
const profilePending = ref(false)
const profileError = ref<string | null>(null)
const profileState = reactive({ firstName: '', lastName: '' })

function openEdit(): void {
  profileState.firstName = user.value?.firstName ?? ''
  profileState.lastName = user.value?.lastName ?? ''
  profileError.value = null
  editing.value = true
}

async function onProfileSubmit(): Promise<void> {
  profilePending.value = true
  profileError.value = null
  try {
    await $fetch('/api/account/profile', {
      method: 'PUT',
      body: { firstName: profileState.firstName, lastName: profileState.lastName }
    })
    // La session porte le nom affiché dans la navigation : la recharger.
    await refreshSession()
    editing.value = false
    toast.success('Profil mis à jour')
  } catch (err: unknown) {
    profileError.value = readErrorMessage(err) ?? 'Impossible de mettre à jour le profil.'
  } finally {
    profilePending.value = false
  }
}

// --- Mot de passe -----------------------------------------------------------
const changingPassword = ref(false)
const passwordPending = ref(false)
const passwordError = ref<string | null>(null)
const passwordState = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})

function resetPassword(): void {
  passwordState.currentPassword = ''
  passwordState.newPassword = ''
  passwordState.confirmPassword = ''
  passwordError.value = null
}

function openPassword(): void {
  resetPassword()
  changingPassword.value = true
}

async function onPasswordSubmit(): Promise<void> {
  passwordPending.value = true
  passwordError.value = null
  try {
    await $fetch('/api/account/password', { method: 'PUT', body: { ...passwordState } })
    resetPassword()
    changingPassword.value = false
    toast.success('Mot de passe mis à jour')
  } catch (err: unknown) {
    passwordError.value = readErrorMessage(err) ?? 'Impossible de changer le mot de passe.'
  } finally {
    passwordPending.value = false
  }
}

function readErrorMessage(err: unknown): string | null {
  const e = err as {
    statusMessage?: string
    data?: { statusMessage?: string; issues?: Array<{ message: string }> }
  }
  return e.data?.statusMessage || e.data?.issues?.[0]?.message || e.statusMessage || null
}
</script>
