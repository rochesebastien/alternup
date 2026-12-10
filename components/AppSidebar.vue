<template>
  <!-- Barre latérale des espaces connectés : logo, modules de l'espace, pages
       de Suivi, puis outils et compte en pied. Repliable en icônes (desktop,
       état gardé dans un cookie), tiroir sous `md`. -->
  <Sidebar collapsible="icon" class="print:hidden">
    <SidebarHeader class="h-16 shrink-0 justify-center border-b border-[var(--ui-border)] p-0">
      <NuxtLink
        :to="homeLink"
        class="flex h-full items-center px-5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0"
        aria-label="alternup, accueil"
      >
        <!-- Logo complet (permuté en CSS selon le thème, comme dans la barre
             publique), réduit au monogramme quand la barre est repliée. -->
        <img
          src="/images/logo_nav_light.png"
          alt="alternup"
          width="110"
          height="24"
          class="h-6 w-auto dark:hidden group-data-[collapsible=icon]:hidden!"
        >
        <img
          src="/images/logo_nav_dark.png"
          alt="alternup"
          width="110"
          height="24"
          class="hidden h-6 w-auto dark:block group-data-[collapsible=icon]:hidden!"
        >
        <img
          src="/favicon.svg"
          alt=""
          width="24"
          height="24"
          class="hidden size-6 group-data-[collapsible=icon]:block"
        >
      </NuxtLink>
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

      <SidebarGroup class="border-t border-[var(--ui-border)] py-3">
        <SidebarGroupLabel class="px-label h-7">Suivi</SidebarGroupLabel>
        <!-- Tuteur, mobile : l'apprenant choisi filtre les pages de Suivi. En
             desktop, le sélecteur est en haut à droite (bandeau du titre). -->
        <LearnerFocusSwitcher
          v-if="isTutor"
          block
          class="mb-2 md:hidden"
        />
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

    <SidebarFooter class="gap-1 border-t border-[var(--ui-border)] p-2">
      <!-- Outils : boutons ronds sans trait, en ligne (en colonne une fois
           la barre repliée). -->
      <div class="flex items-center gap-1 px-1 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:px-0">
        <NotificationBell :side="isMobile ? 'top' : 'right'" :align="isMobile ? 'start' : 'end'" />
        <ChangelogDialog />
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
          <TooltipContent :side="state === 'collapsed' ? 'right' : 'top'">Changer de thème</TooltipContent>
        </Tooltip>
        <Tooltip v-if="!isMobile">
          <TooltipTrigger as-child>
            <SidebarTrigger class="size-8 rounded-full text-muted-foreground ml-auto group-data-[collapsible=icon]:ml-0" />
          </TooltipTrigger>
          <TooltipContent :side="state === 'collapsed' ? 'right' : 'top'">
            {{ state === 'collapsed' ? 'Déplier' : 'Replier' }} la barre
            <Kbd class="ml-1">{{ shortcutLabel }}</Kbd>
          </TooltipContent>
        </Tooltip>
      </div>

      <SidebarMenu v-if="user">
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
                  <span class="truncate text-xs text-muted-foreground">{{ roleLabel }}</span>
                </span>
                <template v-if="user.onboarding !== 'done'">
                  <span class="size-2 shrink-0 rounded-full bg-primary" aria-hidden="true" />
                  <span class="sr-only">Onboarding à terminer</span>
                </template>
                <Icon name="i-lucide-chevrons-up-down" class="size-4 shrink-0 text-muted-foreground" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              :side="isMobile ? 'top' : 'right'"
              align="end"
              :side-offset="8"
              class="min-w-56"
            >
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
const { isTutor, main, suivi, isActive } = useSpaceNav()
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
