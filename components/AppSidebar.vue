<template>
  <!-- Barre latérale des espaces connectés, disposée comme celle de Firecrawl :
       logo et repli en tête, modules de l'espace puis pages de Suivi, et en pied
       la relance d'onboarding (carte) et le compte. Les outils (nouveautés,
       cloche, thème) sont dans l'en-tête de la page. Repliable en icônes
       (desktop, état gardé dans un cookie), tiroir sous `md`. -->
  <Sidebar collapsible="icon" class="print:hidden">
    <SidebarHeader class="h-16 shrink-0 flex-row items-center gap-2 border-b border-[var(--ui-border)] px-4 py-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0">
      <NuxtLink
        :to="homeLink"
        class="flex min-w-0 flex-1 items-center group-data-[collapsible=icon]:hidden"
        aria-label="alternup, accueil"
      >
        <!-- Logo permuté en CSS selon le thème, comme dans la barre publique. -->
        <img src="/images/logo_nav_light.png" alt="alternup" width="110" height="24" class="h-6 w-auto dark:hidden">
        <img src="/images/logo_nav_dark.png" alt="alternup" width="110" height="24" class="hidden h-6 w-auto dark:block">
      </NuxtLink>
      <!-- Repli : à droite du logo, seul en tête une fois la barre repliée.
           Inutile dans le tiroir mobile, qui se ferme d'un geste. -->
      <Tooltip v-if="!isMobile">
        <TooltipTrigger as-child>
          <SidebarTrigger class="size-8 shrink-0 rounded-full text-muted-foreground" />
        </TooltipTrigger>
        <TooltipContent side="right">
          {{ state === 'collapsed' ? 'Déplier' : 'Replier' }} la barre
          <Kbd class="ml-1">{{ shortcutLabel }}</Kbd>
        </TooltipContent>
      </Tooltip>
    </SidebarHeader>

    <SidebarContent class="gap-0">
      <SidebarGroup class="py-3">
        <SidebarMenu>
          <SidebarMenuItem v-for="item in main" :key="item.to">
            <SidebarMenuButton as-child :is-active="isActive(item.to)" :tooltip="item.label">
              <NuxtLink :to="item.to" :aria-current="isActive(item.to) ? 'page' : undefined">
                <Icon :name="item.icon" />
                <span>{{ item.label }}</span>
              </NuxtLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>

      <SidebarGroup class="py-3">
        <SidebarGroupLabel class="px-label h-7">Suivi</SidebarGroupLabel>
        <!-- Tuteur, mobile : l'apprenant choisi filtre les pages de Suivi. En
             desktop, c'est la pastille ronde en bas à droite (LearnerDock). -->
        <LearnerFocusSwitcher block class="mb-2 md:hidden" />
        <SidebarMenu>
          <SidebarMenuItem v-for="item in suivi" :key="item.to">
            <SidebarMenuButton as-child :is-active="isActive(item.to)" :tooltip="item.label">
              <NuxtLink :to="item.to" :aria-current="isActive(item.to) ? 'page' : undefined">
                <Icon :name="item.icon" />
                <span>{{ item.label }}</span>
              </NuxtLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>

    <SidebarFooter class="gap-2 p-2">
      <!-- Onboarding reporté : carte de relance (à la place de la carte des
           crédits chez Firecrawl), jusqu'à l'envoi du questionnaire. -->
      <div
        v-if="user && user.onboarding !== 'done'"
        class="rounded-lg border border-[var(--ui-border)] bg-card p-3 group-data-[collapsible=icon]:hidden"
      >
        <p class="flex items-center gap-2 text-sm font-medium text-[var(--ui-text)]">
          <span class="size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
          Onboarding à terminer
        </p>
        <p class="mt-1 text-xs text-muted-foreground">Deux minutes pour personnaliser votre suivi.</p>
        <Button to="/onboarding" size="sm" class="mt-3 w-full">Reprendre</Button>
      </div>

      <!-- Mobile : l'en-tête de page n'y affiche pas les outils. -->
      <div v-if="isMobile" class="flex items-center gap-1 px-1">
        <ChangelogDialog />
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
      </div>

      <SidebarMenu v-if="user" class="border-t border-[var(--ui-border)] pt-2">
        <SidebarMenuItem>
          <!-- Non modal, comme dans la barre publique : un menu de navigation
               n'a pas à verrouiller la page. -->
          <DropdownMenu :modal="false">
            <DropdownMenuTrigger as-child>
              <SidebarMenuButton
                size="lg"
                class="data-[state=open]:bg-sidebar-accent"
                aria-label="Menu du compte"
              >
                <span
                  class="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--ui-bg-inverted)] text-xs font-semibold text-[var(--ui-text-inverted)]"
                  aria-hidden="true"
                >
                  <Icon v-if="loggingOut" name="i-lucide-loader-2" class="size-4 animate-spin" />
                  <template v-else>{{ initials }}</template>
                </span>
                <span class="grid min-w-0 flex-1 text-left leading-tight">
                  <span class="truncate text-sm font-medium">{{ user.firstName }} {{ user.lastName }}</span>
                  <span class="truncate text-xs text-muted-foreground">{{ user.email }}</span>
                </span>
                <Icon name="i-lucide-chevrons-up-down" class="size-4 shrink-0 text-muted-foreground" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              :side="isMobile ? 'top' : 'right'"
              align="end"
              :side-offset="8"
              class="min-w-56"
            >
              <DropdownMenuLabel class="font-normal">
                <span class="block text-sm font-medium">{{ user.firstName }} {{ user.lastName }}</span>
                <span class="block text-xs text-muted-foreground">{{ roleLabel }}</span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <AccountMenuItems :items="accountItems" />
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>

    <SidebarRail />
  </Sidebar>
</template>

<script setup lang="ts">
import { Role } from '~/shared/utils/enums'
import { landingPageFor } from '~/shared/utils/auth-redirect'
import { useSidebar } from '~/components/ui/sidebar'

const { user } = useUserSession()
const { main, suivi, isActive } = useSpaceNav()
const { items: accountItems, loggingOut } = useAccountMenu()
const { isMobile, state, setOpenMobile } = useSidebar()

const homeLink = computed(() => (user.value ? landingPageFor(user.value.role) : '/'))

const ROLE_LABELS: Record<string, string> = {
  [Role.Tutor]: 'Tuteur',
  [Role.Alternant]: 'Alternant',
  [Role.Stagiaire]: 'Stagiaire'
}
const roleLabel = computed(() => (user.value ? ROLE_LABELS[user.value.role] ?? user.value.role : ''))
const initials = computed(() =>
  user.value ? `${user.value.firstName.charAt(0)}${user.value.lastName.charAt(0)}`.toUpperCase() : ''
)

// Raccourci du composant (Ctrl/⌘ + B), affiché selon la plateforme une fois
// monté : le serveur ne connaît pas le système du visiteur.
const isMac = ref(false)
onMounted(() => { isMac.value = /Mac|iP(hone|ad)/.test(navigator.platform) })
const shortcutLabel = computed(() => (isMac.value ? '⌘B' : 'Ctrl B'))

const colorMode = useColorMode()
function toggleColorMode() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}

// Tiroir mobile : il se referme à chaque navigation.
const route = useRoute()
watch(() => route.fullPath, () => setOpenMobile(false))
</script>
