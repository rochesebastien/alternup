<template>
  <div>
    <PageHeader title="Mon compte" subtitle="Votre identité, votre parcours et votre mot de passe." />

    <!-- Identité : lecture + édition du prénom / nom -->
    <section v-if="user" class="app-x grid gap-x-12 gap-y-6 border-b py-8 lg:grid-cols-[300px_minmax(0,680px)]">
      <div>
        <h2 class="text-[22px] leading-[1.15] font-medium">Identité</h2>
        <Button v-if="!editing" variant="outline" class="mt-4 h-11 px-4 text-[15px]" @click="openEdit">
          <Icon name="i-pixel-pen-solid" />
          Modifier
        </Button>
      </div>

      <!-- Lecture -->
      <div v-if="!editing" class="flex flex-wrap items-start gap-x-6 gap-y-4">
        <UserAvatar :person="user" size="xl" tone="brand" />
        <dl class="app-dl grid min-w-0 flex-1 basis-64 gap-x-8 gap-y-5 sm:grid-cols-2">
          <div>
            <dt>Prénom</dt>
            <dd>{{ user.firstName }}</dd>
          </div>
          <div>
            <dt>Nom</dt>
            <dd>{{ user.lastName }}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd class="break-all">{{ user.email }}</dd>
          </div>
          <div>
            <dt>Rôle</dt>
            <dd>{{ roleLabel }}</dd>
          </div>
        </dl>
      </div>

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

        <p class="text-[15px] text-muted">
          L'adresse e-mail et le rôle ne sont pas modifiables ici : contactez votre tuteur si
          l'un des deux est incorrect.
        </p>

        <Alert v-if="profileError" variant="destructive">
          <Icon name="i-pixel-exclamation-triangle-solid" />
          <AlertTitle class="line-clamp-none">{{ profileError }}</AlertTitle>
        </Alert>

        <div class="flex justify-end gap-2">
          <Button variant="ghost" @click="editing = false">Annuler</Button>
          <Button type="submit" :loading="profilePending">
            <Icon name="i-pixel-check-solid" />
            Enregistrer
          </Button>
        </div>
      </Form>
    </section>

    <!-- Parcours : réponses au questionnaire de bienvenue (/onboarding) -->
    <section v-if="user" class="app-x grid gap-x-12 gap-y-6 border-b py-8 lg:grid-cols-[300px_minmax(0,680px)]">
      <div>
        <h2 class="text-[22px] leading-[1.15] font-medium">Mon parcours</h2>
        <p class="mt-2 text-[15px] text-muted">
          {{
            user.role === Role.Tutor
              ? 'Votre rôle, votre organisation et vos attentes.'
              : 'Votre formation, votre entreprise et vos attentes.'
          }}
        </p>
        <Button variant="outline" class="mt-4 h-11 px-4 text-[15px]" to="/onboarding?again=1">
          <Icon :name="parcours.length ? 'i-pixel-pen-solid' : 'i-pixel-sparkles-solid'" />
          {{ parcours.length ? 'Modifier' : 'Répondre' }}
        </Button>
      </div>

      <dl v-if="parcours.length" class="app-dl grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <div v-for="row in parcours" :key="row.label">
          <dt>{{ row.label }}</dt>
          <dd>{{ row.value }}</dd>
        </div>
      </dl>
      <p v-else class="text-base text-muted">
        Vous n'avez pas encore répondu au questionnaire de bienvenue. Deux minutes suffisent.
      </p>
    </section>

    <!-- Mot de passe -->
    <section class="app-x grid gap-x-12 gap-y-6 border-b py-8 lg:grid-cols-[300px_minmax(0,680px)]">
      <div>
        <h2 class="text-[22px] leading-[1.15] font-medium">Mot de passe</h2>
        <p class="mt-2 text-[15px] text-muted">{{ MIN_PASSWORD_LENGTH }} caractères minimum.</p>
        <Button v-if="!changingPassword" variant="outline" class="mt-4 h-11 px-4 text-[15px]" @click="openPassword">
          <Icon name="i-pixel-lock-alt-solid" />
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
          <Icon name="i-pixel-exclamation-triangle-solid" />
          <AlertTitle class="line-clamp-none">{{ passwordError }}</AlertTitle>
        </Alert>

        <div class="flex justify-end gap-2">
          <Button variant="ghost" @click="changingPassword = false">Annuler</Button>
          <Button type="submit" :loading="passwordPending">
            <Icon name="i-pixel-check-solid" />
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
