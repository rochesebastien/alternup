<template>
  <!-- Barre latérale des espaces connectés : logo et repli en tête, modules de l'espace
       puis pages de Suivi, et en pied la relance d'onboarding et le compte. Les outils
       (nouveautés, cloche, thème) sont dans le bandeau de la page. Repliable en icônes
       (desktop, état gardé dans un cookie), tiroir sous `md`. -->
  <Sidebar collapsible="icon" class="print:hidden">
    <SidebarHeader class="h-14 shrink-0 flex-row items-stretch gap-0 border-b p-0">
      <NuxtLink
        :to="homeLink"
        class="flex min-w-0 flex-1 items-center px-5 group-data-[collapsible=icon]:hidden"
        aria-label="alternup, accueil"
      >
        <SiteLogo class="h-[22px]" />
      </NuxtLink>
      <!-- Repli : à droite du logo, seul en tête une fois la barre repliée.
           Inutile dans le tiroir mobile, qui se ferme d'un geste. -->
      <Tooltip v-if="!isMobile">
        <TooltipTrigger as-child>
          <SidebarTrigger class="h-full w-[52px] shrink-0 rounded-none text-muted-foreground group-data-[collapsible=icon]:w-full" />
        </TooltipTrigger>
        <TooltipContent side="right">
          {{ state === 'collapsed' ? 'Déplier' : 'Replier' }} la barre
          <Kbd class="ml-1">{{ shortcutLabel }}</Kbd>
        </TooltipContent>
      </Tooltip>
    </SidebarHeader>

    <SidebarContent class="gap-0">
      <SidebarGroup class="p-0 py-3">
        <SidebarMenu class="gap-0">
          <SidebarMenuItem v-for="item in main" :key="item.to">
            <SidebarMenuButton as-child :is-active="isActive(item.to)" :tooltip="item.label">
              <NuxtLink :to="item.to" :aria-current="isActive(item.to) ? 'page' : undefined">
                <Icon :name="item.icon" />
                <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                <i v-if="isActive(item.to)" class="px-ic px-ic--next text-xs" aria-hidden="true" />
              </NuxtLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>

      <SidebarGroup class="border-t p-0 py-3">
        <SidebarGroupLabel class="px-label h-9 rounded-none px-5 group-data-[collapsible=icon]:hidden">Suivi</SidebarGroupLabel>
        <SidebarMenu class="gap-0">
          <SidebarMenuItem v-for="item in suivi" :key="item.to">
            <SidebarMenuButton as-child :is-active="isActive(item.to)" :tooltip="item.label">
              <NuxtLink :to="item.to" :aria-current="isActive(item.to) ? 'page' : undefined">
                <Icon :name="item.icon" />
                <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
                <i v-if="isActive(item.to)" class="px-ic px-ic--next text-xs" aria-hidden="true" />
              </NuxtLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>

    <SidebarFooter class="gap-0 p-0">
      <!-- Onboarding reporté : relance jusqu'à l'envoi du questionnaire. -->
      <div
        v-if="user && user.onboarding !== 'done'"
        class="relative border-t bg-muted p-5 px-tab group-data-[collapsible=icon]:hidden"
      >
        <p class="text-[15px] font-medium text-[var(--ui-text)]">Terminez votre onboarding</p>
        <p class="mt-1 text-sm text-muted-foreground">Deux minutes pour personnaliser votre suivi.</p>
        <Button to="/onboarding" size="sm" class="mt-3 w-full">Reprendre</Button>
      </div>

      <!-- Mobile : le bandeau n'y affiche pas ces deux outils. -->
      <div v-if="isMobile" class="grid grid-cols-2 border-t text-sm font-medium">
        <ChangelogDialog>
          <template #trigger="{ show }">
            <button type="button" class="flex h-12 items-center justify-center gap-2 border-r" @click="show">
              <Icon name="i-pixel-bullhorn-solid" class="size-4" />
              Nouveautés
            </button>
          </template>
        </ChangelogDialog>
        <button type="button" class="flex h-12 items-center justify-center gap-2" @click="toggleColorMode">
          <Icon name="i-pixel-moon-solid" class="size-4 dark:hidden" />
          <Icon name="i-pixel-sun-solid" class="hidden size-4 dark:block" />
          Thème
        </button>
      </div>

      <SidebarMenu v-if="user" class="border-t">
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
                  data-icon-only
                  class="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-[13px] font-semibold text-primary-foreground"
                  aria-hidden="true"
                >
                  <Icon v-if="loggingOut" name="i-pixel-circle-notch-solid" class="size-4 animate-spin" />
                  <template v-else>{{ initials }}</template>
                </span>
                <span class="grid min-w-0 flex-1 text-left leading-tight">
                  <span class="truncate text-[15px] text-[var(--ui-text)]">{{ user.firstName }} {{ user.lastName }}</span>
                  <span class="mt-0.5 truncate text-[13px] font-normal text-muted-foreground">{{ roleLabel }}</span>
                </span>
                <Icon name="i-pixel-sort-solid" class="group-data-[collapsible=icon]:hidden" />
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
                <span class="block text-xs text-muted-foreground">{{ user.email }}</span>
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
