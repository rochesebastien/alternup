<template>
  <!-- Page d'erreur globale (404 et erreurs fatales) : rendue à la place de
       app.vue, elle recompose un shell minimal (logo et message) cohérent avec
       AppShell sans en dépendre. -->
  <div class="site flex min-h-screen flex-col bg-[var(--ui-bg)] text-[var(--ui-text)]">
    <header class="border-b">
      <div class="flex h-14">
        <NuxtLink :to="homePath" class="nav-cell w-[145px] justify-center" aria-label="Alternup, accueil">
          <SiteLogo class="h-[22px]" />
        </NuxtLink>
      </div>
    </header>

    <main class="relative flex grow flex-col overflow-hidden px-5 pt-16 pb-[260px] lg:px-10 lg:pt-26">
      <div class="flex max-w-xl flex-col items-start gap-6">
        <p class="px-label flex items-center gap-2.5 !text-[var(--ui-text)]">
          <span class="px-bullet" aria-hidden="true" />
          Erreur {{ code }}
        </p>
        <h1 class="t-page">{{ is404 ? 'Page introuvable' : 'Une erreur est survenue' }}</h1>
        <p class="text-lg text-pretty text-muted">
          {{ is404
            ? 'Cette page n’existe pas ou a été déplacée.'
            : 'Réessayez dans un instant.' }}
        </p>
        <div class="flex flex-wrap gap-3">
          <SiteButton @click="goHome">Retour à l’accueil</SiteButton>
          <SiteButton variant="secondary" @click="goBack">Page précédente</SiteButton>
        </div>
      </div>
      <PixelStairs
        class="!absolute right-0 bottom-0 [--u:62px] lg:[--u:92px]"
        :steps="[1, 2, 3]"
        :icons="[{ name: 'notebook', step: 0 }, { name: 'briefcase', step: 1 }, { name: 'graduation-cap', step: 2 }]"
      />
    </main>
  </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'
import { landingPageFor } from '~/shared/utils/auth-redirect'

const props = defineProps<{ error: NuxtError }>()

const code = computed<number>(() => props.error.statusCode ?? 500)
const is404 = computed<boolean>(() => code.value === 404)

// « L'accueil » dépend de la session : le landing de l'espace du rôle pour un
// utilisateur connecté, la landing publique sinon.
const { loggedIn, user } = useUserSession()
const homePath = computed<string>(() =>
  loggedIn.value && user.value ? landingPageFor(user.value.role) : '/'
)

// `clearError` est indispensable : sans lui l'état d'erreur persiste et la
// navigation suivante re-rend cette page.
function goHome(): void {
  clearError({ redirect: homePath.value })
}

function goBack(): void {
  clearError()
  window.history.back()
}

useHead({
  title: is404.value ? 'Page introuvable — Alternup' : 'Erreur — Alternup'
})
</script>
