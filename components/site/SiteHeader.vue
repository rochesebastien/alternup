<template>
  <!-- `scroll-lock-pad` : la barre est `fixed`, donc calée sur le viewport. Elle échappe
       au `padding-right` que Reka pose sur le body quand une modale verrouille le
       défilement, et sauterait de la largeur de la scrollbar. Voir main.css. -->
  <header
    class="scroll-lock-pad fixed inset-x-0 top-0 z-50 border-b bg-[var(--ui-bg)] print:hidden"
    @keydown.esc="closeMenu"
  >
    <div class="flex h-14 justify-between">
      <!-- Largeurs fixes : les traits du haut de l'accueil prolongent ceux des
           cellules (voir pages/index.vue). -->
      <nav aria-label="Principal" class="flex">
        <NuxtLink to="/" class="nav-cell w-[133px] justify-center lg:w-[145px]" aria-label="Alternup, accueil">
          <SiteLogo class="h-[22px]" />
        </NuxtLink>
        <SiteNavLink
          v-for="link in links"
          :key="link.label"
          :to="link.to"
          :active="link.active"
          class="hidden justify-center lg:inline-flex"
          :style="{ width: `${link.width}px` }"
          @click="backToTop"
        >
          {{ link.label }}
        </SiteNavLink>
      </nav>

      <div class="flex">
        <div class="hidden lg:contents">
          <ChangelogDialog>
            <template #trigger="{ show }">
              <button type="button" class="nav-cell nav-cell--end w-14 justify-center" aria-label="Nouveautés" @click="show">
                <Icon name="i-pixel-bullhorn-solid" class="size-[18px]" />
              </button>
            </template>
          </ChangelogDialog>
          <!-- Les deux icônes sont rendues et permutées en CSS : le serveur ignore le
               thème du visiteur. Même raison pour le libellé fixe. -->
          <button type="button" class="nav-cell nav-cell--end w-14 justify-center" aria-label="Changer de thème" @click="toggleTheme">
            <Icon name="i-pixel-moon-solid" class="size-[18px] dark:hidden" />
            <Icon name="i-pixel-sun-solid" class="hidden size-[18px] dark:block" />
          </button>
          <NuxtLink v-if="!loggedIn" to="/login" class="nav-cell nav-cell--end">Connexion</NuxtLink>
        </div>
        <NuxtLink :to="entry.to" class="nav-cell nav-cell--brand lg:px-6">
          <span class="max-sm:hidden">{{ entry.short }}</span>
          <span class="sm:hidden">{{ loggedIn ? entry.short : 'Compte' }}</span>
          <span class="px-ic px-ic--next text-[11px]" aria-hidden="true" />
        </NuxtLink>
        <button
          type="button"
          class="nav-cell w-14 justify-center border-r-0 lg:hidden"
          :aria-label="menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'"
          :aria-expanded="menuOpen"
          aria-controls="site-menu"
          @click="menuOpen = !menuOpen"
        >
          <Icon :name="menuOpen ? 'i-pixel-times-solid' : 'i-pixel-bars-solid'" class="size-5" />
        </button>
      </div>
    </div>

    <!-- Nœuds de la grille, au pied des traits du logo et du dernier lien. -->
    <span class="px-node left-[142px] bottom-[-3px] hidden lg:block" aria-hidden="true" />
    <span class="px-node left-[512px] bottom-[-3px] hidden lg:block" aria-hidden="true" />

    <nav
      v-if="menuOpen"
      id="site-menu"
      aria-label="Menu"
      class="px-reveal absolute inset-x-0 top-full max-h-[calc(100dvh-57px)] overflow-y-auto border-y bg-[var(--ui-bg)] lg:hidden"
    >
      <NuxtLink v-for="link in menuLinks" :key="link.label" :to="link.to" class="menu-row" @click="onMenuLink">
        {{ link.label }}
        <span class="px-ic px-ic--next text-[12px]" aria-hidden="true" />
      </NuxtLink>
      <button type="button" class="menu-row" @click="toggleTheme">
        Changer de thème
        <Icon name="i-pixel-moon-solid" class="size-5 dark:hidden" />
        <Icon name="i-pixel-sun-solid" class="hidden size-5 dark:block" />
      </button>
    </nav>
  </header>
</template>

<script setup lang="ts">
import { profileFromQuery } from '~/shared/utils/site-features'

const route = useRoute()
const { entry, loggedIn } = useAccountEntry()

const profile = computed(() => (route.path === '/features' ? profileFromQuery(route.query.profil) : null))

const links = computed(() => [
  { label: 'Fonctionnalités', to: '/features', width: 153, active: profile.value === 'toutes' },
  { label: 'Tuteurs', to: '/features?profil=tuteurs', width: 93, active: profile.value === 'tuteurs' },
  { label: 'Apprenants', to: '/features?profil=apprenants', width: 124, active: profile.value === 'apprenants' }
])

const menuLinks = computed(() => [
  ...links.value,
  ...(loggedIn.value ? [] : [{ label: 'Connexion', to: '/login' }]),
  { label: entry.value.short, to: entry.value.to }
])

// D'un profil à l'autre la page ne change pas : le routeur laisse le défilement en
// place, et le clic paraîtrait sans effet depuis le bas de la page.
function backToTop() {
  if (route.path === '/features') window.scrollTo({ top: 0 })
}

const menuOpen = ref(false)
function closeMenu() {
  menuOpen.value = false
}
function onMenuLink() {
  closeMenu()
  backToTop()
}
watch(() => route.fullPath, closeMenu)

const colorMode = useColorMode()
function toggleTheme() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}
</script>

<style scoped>
.menu-row {
  display: flex;
  width: 100%;
  min-height: 56px;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 0 20px;
  border-top: 1px solid var(--ui-border);
  font-size: 18px;
  font-weight: 500;
  text-align: left;
}

.menu-row:first-child {
  border-top: 0;
}

.menu-row:hover,
.menu-row:focus-visible {
  background: var(--ui-bg-muted);
}

.menu-row:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: -2px;
}
</style>
