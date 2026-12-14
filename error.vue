<template>
  <!-- Page d'erreur globale (404 et erreurs fatales) : rendue à la place de
       app.vue, elle recompose un shell minimal (logo + footer) cohérent avec
       AppShell sans en dépendre. -->
  <TooltipProvider :delay-duration="200" :skip-delay-duration="300">
    <div class="min-h-screen flex flex-col bg-[var(--ui-bg)]">
      <header class="border-b border-[var(--ui-border)]">
        <div class="gsec border-t-0">
          <div class="gcol gcol--plain px-cross-b h-16 flex items-stretch">
            <NuxtLink
              :to="homePath"
              class="flex items-center px-5 border-r border-[var(--ui-border)]"
              aria-label="alternup, accueil"
            >
              <!-- Même permutation CSS light/dark que AppShell : le logo est visible
                   dès le premier rendu, sans attendre l'hydratation. -->
              <img
                src="/images/logo_nav_light.png"
                alt="alternup"
                width="110"
                height="24"
                class="h-6 w-auto dark:hidden"
              >
              <img
                src="/images/logo_nav_dark.png"
                alt="alternup"
                width="110"
                height="24"
                class="h-6 w-auto hidden dark:block"
              >
            </NuxtLink>
          </div>
        </div>
      </header>

      <main class="flex-1 flex flex-col px-4">
        <!-- Colonne de la grille sur fond quadrillé ; le code en très grand,
             encadré de jaune : c'est lui le visuel de la page. -->
        <div class="gcol gcol--plain px-cells flex-1 flex items-center px-[var(--px-pad)] py-16">
          <div class="flex flex-col items-start gap-6 max-w-xl">
            <p
              aria-hidden="true"
              class="px-mark select-none text-[clamp(6rem,20vw,11rem)] font-medium leading-[0.95] tracking-[-0.045em]"
            >
              {{ code }}
            </p>

            <h1 class="text-[clamp(28px,3.2vw,44px)] font-medium leading-[1.1] tracking-[-0.03em] text-[var(--ui-text)]">
              {{ is404 ? 'Page introuvable' : 'Une erreur est survenue' }}
            </h1>
            <p class="text-[17px] text-[var(--ui-text-muted)]">
              <template v-if="is404">
                Cette page n'existe pas ou a été déplacée. Vérifiez l'adresse,
                ou repartez de l'accueil.
              </template>
              <template v-else>
                Quelque chose s'est mal passé de notre côté. Réessayez dans un
                instant, ou repartez de l'accueil.
              </template>
            </p>

            <div class="mt-2 flex flex-wrap items-center gap-3">
              <Button variant="brand" size="lg" @click="goHome">
                <Icon name="i-lucide-house" />
                Retour à l'accueil
              </Button>
              <Button variant="ghost" size="lg" @click="goBack">
                <Icon name="i-lucide-arrow-left" />
                Page précédente
              </Button>
            </div>
          </div>
        </div>
      </main>

      <footer class="gsec">
        <div class="gcol px-[var(--px-pad)] py-5">
          <span class="px-label">© 2026 Alternup</span>
        </div>
      </footer>
    </div>
  </TooltipProvider>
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
