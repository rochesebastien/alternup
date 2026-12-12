<template>
  <!-- Coquille des espaces connectés (tuteur, apprenant, pages communes) :
       barre latérale à gauche, contenu dans la colonne de la grille. L'état
       replié est lu dans le cookie du composant dès le rendu serveur. -->
  <SidebarProvider :default-open="sidebarState !== false" class="bg-[var(--ui-bg)] text-[var(--ui-text)]">
    <AppSidebar />

    <SidebarInset class="min-w-0 bg-[var(--ui-bg)]">
      <!-- Sous `md` : barre compacte qui ouvre le tiroir. `sticky` plutôt que
           `fixed` : elle reste dans le flux et suit le décalage que Reka pose
           sur le body quand une modale verrouille le défilement. -->
      <header
        class="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-[var(--ui-border)] bg-[var(--ui-bg)] px-3 md:hidden print:hidden"
      >
        <SidebarTrigger class="size-9 rounded-full text-muted-foreground">
          <Icon name="i-lucide-menu" class="size-5" />
        </SidebarTrigger>
        <NuxtLink :to="homeLink" class="flex items-center" aria-label="alternup, accueil">
          <img src="/images/logo_nav_light.png" alt="alternup" width="110" height="24" class="h-5 w-auto dark:hidden">
          <img src="/images/logo_nav_dark.png" alt="alternup" width="110" height="24" class="hidden h-5 w-auto dark:block">
        </NuxtLink>
        <div class="flex-1" />
        <NotificationBell />
      </header>

      <!-- Dès `md`, le bord de la barre latérale sert de trait gauche à la
           colonne, calée à gauche : sans cela, deux traits parallèles à 16 px
           d'écart, ou une colonne centrée sans trait gauche sur grand écran. -->
      <main class="flex flex-1 flex-col px-4 md:pl-0 print:p-0">
        <div
          class="gcol gcol--plain flex-1 md:ml-0 md:border-l-0 print:max-w-none print:border-0"
          :style="{ '--gcol-max': 'var(--container-7xl)', '--band-end': '15rem' }"
        >
          <!-- En-tête : même hauteur que l'en-tête de la barre latérale, son
               trait bas la prolonge. Titre de la page à gauche, posé par
               <PageHeader> (positionné par rapport à cette colonne) ; outils à droite, au-dessus du titre (`z-20`), qui
               leur laisse la place via `--band-end`. Sous `md`, la barre
               compacte porte la cloche et le tiroir le reste. -->
          <div class="px-cross-b flex h-16 items-center justify-end gap-1.5 border-b border-[var(--ui-border)] px-6 print:hidden">
            <div class="relative z-20 hidden items-center gap-1.5 md:flex">
              <ChangelogDialog labelled />
              <NotificationBell />
              <Tooltip>
                <TooltipTrigger as-child>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    class="text-muted-foreground"
                    aria-label="Changer de thème"
                    @click="toggleColorMode"
                  >
                    <Icon name="i-lucide-moon" class="size-4 dark:hidden" />
                    <Icon name="i-lucide-sun" class="hidden size-4 dark:block" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Changer de thème</TooltipContent>
              </Tooltip>
            </div>
          </div>
          <slot />
        </div>
      </main>

      <footer class="gsec md:pl-0 print:hidden">
        <div class="gcol md:ml-0 md:border-l-0 flex items-center justify-between gap-8 px-[var(--px-pad)] py-5" style="--gcol-max: var(--container-7xl)">
          <span class="px-label">© 2026 Alternup</span>
          <span class="px-label">v{{ appVersion }}</span>
        </div>
      </footer>
    </SidebarInset>

    <!-- Tuteur : choix de l'apprenant suivi, pastille ronde en bas à droite. -->
    <LearnerDock />
  </SidebarProvider>
</template>

<script setup lang="ts">
import { landingPageFor } from '~/shared/utils/auth-redirect'
import { SIDEBAR_COOKIE_NAME } from '~/components/ui/sidebar/utils'

const { user } = useUserSession()
const homeLink = computed(() => (user.value ? landingPageFor(user.value.role) : '/'))
const appVersion = useRuntimeConfig().public.appVersion

const colorMode = useColorMode()
function toggleColorMode() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}

// `useCookie` lit le cookie côté serveur comme côté client : sans lui, le
// serveur rendrait toujours la barre dépliée et l'hydratation divergerait pour
// qui l'a repliée.
const sidebarState = useCookie<boolean | undefined>(SIDEBAR_COOKIE_NAME, { readonly: true })
</script>
