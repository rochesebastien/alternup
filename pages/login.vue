<template>
  <AuthShell>
    <div>
      <div class="mb-8">
        <h1 class="text-4xl font-medium tracking-[-0.035em] text-[var(--ui-text)]">Connexion</h1>
        <p class="text-sm text-[var(--ui-text-muted)] mt-1.5">
          Accédez à votre espace Alternup.
        </p>
      </div>

      <Alert v-if="serverError" variant="destructive" class="mb-5">
        <AlertTitle>{{ serverError }}</AlertTitle>
      </Alert>

      <Form
        :state="state"
        :schema="loginInputSchema"
        class="space-y-4"
        @submit="onSubmit"
      >
        <FormField label="Email" name="email" required>
          <Input
            v-model="state.email"
            type="email"
            placeholder="vous@exemple.com"
            autocomplete="email"
            size="lg"
          />
        </FormField>

        <FormField label="Mot de passe" name="password" required>
          <Input
            v-model="state.password"
            type="password"
            autocomplete="current-password"
            size="lg"
          />
        </FormField>

        <Button
          type="submit"
          size="lg"
          class="mt-2 w-full"
          :loading="pending"
        >
          Se connecter
        </Button>
      </Form>

      <p class="text-sm text-[var(--ui-text-muted)] mt-6">
        Pas encore de compte ?
        <NuxtLink to="/register" class="font-medium text-[var(--ui-text)] underline underline-offset-4 hover:no-underline">
          S'inscrire
        </NuxtLink>
      </p>
    </div>
  </AuthShell>
</template>

<script setup lang="ts">
import type { FormSubmitEvent } from '~/components/ui/form'
import { loginInputSchema, type LoginInput } from '~/shared/utils/auth-credentials'
import { resolvePostLoginPath } from '~/shared/utils/auth-redirect'

definePageMeta({ auth: false })

const route = useRoute()
const { fetch: refreshSession, user } = useUserSession()

const state = reactive<{ email: string; password: string }>({
  email: '',
  password: ''
})

const pending = ref(false)
const serverError = ref<string | null>(null)

async function onSubmit(event: FormSubmitEvent<LoginInput>) {
  pending.value = true
  serverError.value = null
  try {
    await $fetch('/api/auth/login', { method: 'POST', body: event.data })
    await refreshSession()
    if (!user.value) {
      serverError.value = 'Session indisponible. Réessayez.'
      return
    }
    const requested = typeof route.query.redirect === 'string' ? route.query.redirect : null
    await navigateTo(resolvePostLoginPath(user.value.role, requested))
  } catch (err: unknown) {
    const e = err as { statusMessage?: string; data?: { statusMessage?: string } }
    serverError.value = e.data?.statusMessage || e.statusMessage || 'Identifiants invalides.'
  } finally {
    pending.value = false
  }
}
</script>
