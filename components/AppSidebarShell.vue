<template>
  <!-- Coquille des espaces connectés (tuteur, apprenant, pages communes) : barre
       latérale à gauche, contenu bord à bord à droite. L'état replié est lu dans le
       cookie du composant dès le rendu serveur. -->
  <SidebarProvider :default-open="sidebarState !== false" class="site bg-[var(--ui-bg)] text-[var(--ui-text)]">
    <AppSidebar />

    <SidebarInset class="min-w-0 bg-[var(--ui-bg)]">
      <!-- Sous `md` : barre compacte qui ouvre le tiroir. `sticky` plutôt que
           `fixed` : elle reste dans le flux et suit le décalage que Reka pose
           sur le body quand une modale verrouille le défilement. -->
      <div class="sticky top-0 z-30 flex h-14 items-stretch border-b bg-[var(--ui-bg)] md:hidden print:hidden">
        <NuxtLink :to="homeLink" class="flex items-center px-5" aria-label="alternup, accueil">
          <SiteLogo class="h-[22px]" />
        </NuxtLink>
        <div class="flex-1" />
        <NotificationBell />
        <SidebarTrigger class="nav-cell nav-cell--end h-full w-14 justify-center rounded-none px-0">
          <Icon name="i-pixel-bars-solid" class="size-5" />
        </SidebarTrigger>
      </div>

      <!-- Bandeau : le fil d'Ariane, posé par <PageHeader> (positionné par rapport à
           cette colonne), à gauche ; les outils en cellules à droite, au-dessus. -->
      <div class="relative flex-1 print:p-0" :class="{ 'pb-24': isTutor }">
        <div class="hidden h-14 justify-end border-b md:flex print:hidden">
          <div class="relative z-20 flex">
            <ChangelogDialog>
              <template #trigger="{ show }">
                <Tooltip>
                  <TooltipTrigger as-child>
                    <button
                      type="button"
                      class="nav-cell nav-cell--end w-14 justify-center px-0"
                      aria-label="Nouveautés de l'application"
                      @click="show"
                    >
                      <Icon name="i-pixel-bullhorn-solid" class="size-[18px]" />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent>Nouveautés</TooltipContent>
                </Tooltip>
              </template>
            </ChangelogDialog>
            <NotificationBell />
            <Tooltip>
              <TooltipTrigger as-child>
                <button
                  type="button"
                  class="nav-cell nav-cell--end w-14 justify-center px-0"
                  aria-label="Changer de thème"
                  @click="toggleColorMode"
                >
                  <Icon name="i-pixel-moon-solid" class="size-[18px] dark:hidden" />
                  <Icon name="i-pixel-sun-solid" class="hidden size-[18px] dark:block" />
                </button>
              </TooltipTrigger>
              <TooltipContent>Changer de thème</TooltipContent>
            </Tooltip>
          </div>
        </div>
        <slot />
      </div>
    </SidebarInset>

    <!-- Tuteur : choix de l'apprenant suivi, pastille ronde en bas à droite. -->
    <LearnerDock />
  </SidebarProvider>
</template>

<script setup lang="ts">
import { landingPageFor } from '~/shared/utils/auth-redirect'
import { SIDEBAR_COOKIE_NAME } from '~/components/ui/sidebar/utils'

const { user } = useUserSession()
const { isTutor } = useSpaceNav()
const homeLink = computed(() => (user.value ? landingPageFor(user.value.role) : '/'))

const colorMode = useColorMode()
function toggleColorMode() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}

// `useCookie` lit le cookie côté serveur comme côté client : sans lui, le
// serveur rendrait toujours la barre dépliée et l'hydratation divergerait pour
// qui l'a repliée.
const sidebarState = useCookie<boolean | undefined>(SIDEBAR_COOKIE_NAME, { readonly: true })
</script>
