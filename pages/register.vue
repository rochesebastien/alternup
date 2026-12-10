<template>
  <AuthShell>
    <div>
      <div class="mb-8">
        <h1 class="text-4xl font-medium tracking-[-0.035em] text-[var(--ui-text)]">Créer un compte</h1>
        <p class="text-sm text-[var(--ui-text-muted)] mt-1.5">
          {{ invitation ? 'Finalisez votre inscription pour rejoindre votre tuteur.' : 'Choisissez votre rôle pour commencer.' }}
        </p>
      </div>

      <Alert v-if="invitation" variant="success" class="mb-5">
        <Icon name="i-lucide-mail-check" />
        <AlertTitle class="line-clamp-none">Invitation de {{ invitation.tutor.firstName }} {{ invitation.tutor.lastName }}</AlertTitle>
        <AlertDescription>
          Vous serez placé sous sa responsabilité en tant {{ invitation.role === 'Alternant' ? 'qu\'alternant' : 'que stagiaire' }}.
        </AlertDescription>
      </Alert>

      <Alert v-if="inviteError" variant="warning" class="mb-5">
        <Icon name="i-lucide-mail-x" />
        <AlertTitle>Invitation invalide</AlertTitle>
        <AlertDescription>{{ inviteError }}</AlertDescription>
      </Alert>

      <Alert v-if="serverError" variant="destructive" class="mb-5">
        <AlertTitle class="line-clamp-none">{{ serverError }}</AlertTitle>
      </Alert>

      <Form
        :state="state"
        :schema="registerInputSchema"
        class="space-y-4"
        @submit="onSubmit"
      >
        <div class="grid grid-cols-2 gap-3">
          <FormField label="Prénom" name="firstName" required>
            <Input v-model="state.firstName" autocomplete="given-name" size="lg" />
          </FormField>

          <FormField label="Nom" name="lastName" required>
            <Input v-model="state.lastName" autocomplete="family-name" size="lg" />
          </FormField>
        </div>

        <FormField
          label="Email"
          name="email"
          required
          :help="invitation ? 'Imposé par l\'invitation.' : undefined"
        >
          <Input
            v-model="state.email"
            type="email"
            placeholder="vous@exemple.com"
            autocomplete="email"
            size="lg"
            :disabled="!!invitation"
          />
        </FormField>

        <FormField label="Mot de passe" name="password" help="8 caractères minimum." required>
          <Input
            v-model="state.password"
            type="password"
            autocomplete="new-password"
            size="lg"
          />
        </FormField>

        <FormField v-if="!invitation" label="Rôle" name="role" required>
          <SearchSelect v-model="state.role" :items="roleItems" size="lg" />
        </FormField>

        <Button
          type="submit"
          size="lg"
          class="mt-2 w-full"
          :loading="pending"
        >
          Créer mon compte
        </Button>
      </Form>

      <p class="text-sm text-[var(--ui-text-muted)] mt-6">
        Déjà inscrit ?
        <NuxtLink to="/login" class="font-medium text-[var(--ui-text)] underline underline-offset-4 hover:no-underline">
          Se connecter
        </NuxtLink>
      </p>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import { Role } from '~/shared/utils/enums'
import type { FormSubmitEvent } from '~/components/ui/form'
import { registerInputSchema, type RegisterInput } from '~/shared/utils/auth-credentials'
import type { PublicInvitation } from '~/shared/utils/invitations'
import { resolvePostLoginPath } from '~/shared/utils/auth-redirect'

definePageMeta({ auth: false })

const route = useRoute()
const { fetch: refreshSession, user } = useUserSession()

// Onboarding sur invitation (?invite=<token>) : pré-remplit et fige l'email,
// masque le choix du rôle (imposés par l'invitation, revérifiés côté serveur).
const inviteToken = computed(() =>
  typeof route.query.invite === 'string' ? route.query.invite : null
)

// `PublicInvitation | null` explicitement : sans invitation dans l'URL, la
// requête n'est jamais lancée et `data` reste sur le défaut `null`.
const { data: invitation, error: inviteFetchError } = await useFetch<PublicInvitation | null>(
  () => `/api/invitations/token/${inviteToken.value}`,
  { immediate: !!inviteToken.value, default: () => null }
)

const inviteError = computed(() => {
  if (!inviteToken.value || !inviteFetchError.value) return null
  const e = inviteFetchError.value as { statusCode?: number }
  return e.statusCode === 410
    ? 'Cette invitation a expiré. Demandez à votre tuteur de vous renvoyer un lien.'
    : 'Ce lien d\'invitation n\'est plus valide. Vous pouvez créer un compte librement ci-dessous.'
})

const state = reactive<{
  firstName: string
  lastName: string
  email: string
  password: string
  role: Role
}>({
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  role: Role.Alternant
})

watch(
  invitation,
  (inv) => {
    if (!inv) return
    state.email = inv.email
    state.firstName = inv.firstName ?? state.firstName
    state.lastName = inv.lastName ?? state.lastName
    state.role = inv.role
  },
  { immediate: true }
)

const roleItems = [
  { label: 'Alternant', value: Role.Alternant },
  { label: 'Stagiaire', value: Role.Stagiaire },
  { label: 'Tuteur', value: Role.Tutor }
]

const pending = ref(false)
const serverError = ref<string | null>(null)

async function onSubmit(event: FormSubmitEvent<RegisterInput>) {
  pending.value = true
  serverError.value = null
  try {
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: invitation.value
        ? { ...event.data, inviteToken: inviteToken.value }
        : event.data
    })
    await refreshSession()
    if (user.value) {
      await navigateTo(resolvePostLoginPath(user.value.role))
    }
  } catch (err: unknown) {
    const e = err as { statusMessage?: string; data?: { statusMessage?: string } }
    serverError.value = e.data?.statusMessage || e.statusMessage || 'Impossible de créer le compte.'
  } finally {
    pending.value = false
  }
}
</script>
