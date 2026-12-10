<template>
  <!-- `tooltip` : délai court et global pour toutes les infobulles de l'app.
       `locale` : libellés internes de Nuxt UI en français (mois et jours du
       UCalendar de la page offres, aria-labels de navigation…). -->
  <UApp :locale="fr" :tooltip="{ delayDuration: 200, skipDelayDuration: 300 }">
    <!-- shadcn-vue : délai global des infobulles et pile de toasts (vue-sonner). -->
    <TooltipProvider :delay-duration="200" :skip-delay-duration="300">
      <NuxtLayout :name="layoutName">
        <NuxtPage />
      </NuxtLayout>
    </TooltipProvider>
    <ClientOnly>
      <Toaster />
    </ClientOnly>
  </UApp>
</template>

<script setup lang="ts">
import { fr } from '@nuxt/ui/locale'
import 'vue-sonner/style.css'
import { spacePrefixOf } from '~/shared/utils/auth-redirect'
import { ONBOARDING_PATH } from '~/shared/utils/onboarding'

// Le layout est calculé depuis le préfixe de route (ADR-0001 §3) : impossible
// d'oublier une déclaration `definePageMeta({ layout })` sur une nouvelle page.
const PUBLIC_LAYOUT_PAGES = ['/', '/features', '/login', '/register']

const route = useRoute()

const layoutName = computed<'public' | 'tuteur' | 'alternant' | 'onboarding' | 'default'>(() => {
  if (route.path === ONBOARDING_PATH) return 'onboarding'
  const space = spacePrefixOf(route.path)
  if (space === '/tuteur') return 'tuteur'
  if (space === '/alternant') return 'alternant'
  if (PUBLIC_LAYOUT_PAGES.includes(route.path)) return 'public'
  // Pages communes hors espace : /account, /notifications, /forbidden.
  return 'default'
})
</script>
