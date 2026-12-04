<template>
  <div class="min-h-screen flex flex-col bg-[var(--ui-bg)] text-[var(--ui-text)]">
    <!-- ============== NAV (cellules, style « pixel ») ============== -->
    <!-- `scroll-lock-pad` : la nav est `fixed`, donc calée sur le viewport et non
         sur `<body>`. Elle échappe au `padding-right` que Reka pose sur le body
         quand une modale/un menu verrouille le scroll, et sauterait de la largeur
         de la scrollbar à chaque ouverture. Voir assets/css/main.css. -->
    <nav
      class="scroll-lock-pad fixed top-0 left-0 right-0 z-50 bg-[var(--ui-bg)] border-b border-[var(--ui-border)] print:hidden"
      aria-label="Principal"
    >
      <div class="gsec border-t-0">
        <!-- Colonne de la grille : traits latéraux, croix jaunes aux coins bas. -->
        <div class="gcol gcol--plain px-cross-b h-16 flex items-stretch" :style="colStyle">
          <NuxtLink
            :to="homeLink"
            class="flex shrink-0 items-center px-4 sm:px-5 border-r border-[var(--ui-border)]"
            aria-label="alternup, accueil"
          >
            <!-- Les deux variantes sont rendues côté serveur et permutées en CSS
                 selon la classe `dark` : le logo est visible dès le premier
                 rendu, sans attendre l'hydratation. -->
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

          <div class="hidden md:flex items-stretch min-w-0">
            <!-- Liens propres à chaque layout (public / tuteur / alternant),
                 chacun un <AppNavLink>. -->
            <slot name="links" />
          </div>

          <div class="flex-1" />

          <div class="nav-tools">
            <!-- Sous `sm` la barre n'a pas la place : « Nouveautés » disparaît. -->
            <span class="hidden sm:contents"><ChangelogDialog /></span>
            <UTooltip text="Changer de thème">
              <!-- Les deux icônes sont rendues et permutées en CSS (comme le
                   logo) : le serveur ignore le thème du visiteur, une icône
                   choisie en JS différerait à l'hydratation. Même raison pour
                   le libellé fixe. -->
              <UButton
                color="neutral"
                variant="ghost"
                size="sm"
                class="text-[var(--ui-text-muted)] hover:text-[var(--ui-text)]"
                aria-label="Changer de thème"
                @click="toggleColorMode"
              >
                <UIcon name="i-lucide-moon" class="size-4 dark:hidden" />
                <UIcon name="i-lucide-sun" class="size-4 hidden dark:block" />
              </UButton>
            </UTooltip>

            <template v-if="loggedIn && user">
              <NotificationBell />
              <!-- `:modal="false"` : un menu de navigation n'a aucune raison de
                   verrouiller la page. Par défaut UDropdownMenu est modal, ce qui
                   masque la scrollbar et pose `pointer-events: none` sur le body —
                   d'où un reflow au moment même où Floating UI positionne le
                   panneau (première frame mal calée). En non-modal, aucun verrou,
                   et l'on s'aligne sur <NotificationBell> (UPopover) qui n'en pose
                   déjà pas. Contrepartie assumée : pas de piège de focus. -->
              <UDropdownMenu :items="accountItems" :modal="false" :content="{ align: 'end' }">
                <UButton
                  color="neutral"
                  variant="ghost"
                  size="sm"
                  icon="i-lucide-circle-user-round"
                  trailing-icon="i-lucide-chevron-down"
                  class="text-[var(--ui-text-muted)] hover:text-[var(--ui-text)]"
                  :loading="loggingOut"
                  aria-label="Menu du compte"
                >
                  <span class="hidden lg:inline">
                    {{ user.firstName }} {{ user.lastName }}
                  </span>
                </UButton>
              </UDropdownMenu>
            </template>
            <template v-else>
              <UButton
                color="neutral"
                variant="ghost"
                to="/login"
                size="sm"
                class="hidden sm:inline-flex text-[15px] font-normal"
              >
                Connexion
              </UButton>
              <!-- Cellule pleine : même aplat jaune que le lien de la page courante. -->
              <NuxtLink
                to="/register"
                class="hidden sm:inline-flex items-center bg-[var(--ui-primary)] text-[var(--px-ink)] text-[15px] font-medium whitespace-nowrap hover:bg-[color-mix(in_oklab,var(--ui-primary),black_8%)] transition-colors"
              >
                Créer un compte
              </NuxtLink>
            </template>

            <UButton
              :icon="mobileOpen ? 'i-lucide-x' : 'i-lucide-menu'"
              color="neutral"
              variant="ghost"
              size="sm"
              class="md:hidden text-[var(--ui-text-muted)] hover:text-[var(--ui-text)]"
              aria-label="Menu"
              :aria-expanded="mobileOpen"
              @click="mobileOpen = !mobileOpen"
            />
          </div>
        </div>
      </div>

      <!-- Menu mobile : se déroule par paliers sous la barre. -->
      <div
        v-if="mobileOpen"
        class="px-reveal md:hidden absolute top-full left-0 right-0 max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-[var(--ui-border)] bg-[var(--ui-bg)] shadow-[0_24px_40px_-24px_rgba(0,0,0,0.18)]"
      >
        <div class="w-full px-[var(--px-pad)] py-8 flex flex-col gap-1.5">
          <slot name="mobile-links" :close="closeMobile" :link-class="mobileLinkClass" />
          <!-- Sous `sm` la barre ne garde que le logo, le thème et le menu :
               les deux entrées d'authentification passent ici. -->
          <template v-if="!loggedIn">
            <NuxtLink to="/login" :class="mobileLinkClass" class="sm:hidden" @click="closeMobile">
              Connexion
            </NuxtLink>
            <NuxtLink to="/register" :class="mobileLinkClass" class="sm:hidden" @click="closeMobile">
              Créer un compte
            </NuxtLink>
          </template>
          <!-- Entrée commune à tous les espaces (la page /notifications est
               hors espace) : les layouts ne fournissent que leurs modules. -->
          <NuxtLink
            v-if="loggedIn"
            to="/notifications"
            :class="mobileLinkClass"
            @click="closeMobile"
          >
            Notifications
            <span
              v-if="notificationCount > 0"
              class="min-w-5 h-5 px-1 bg-[var(--ui-error)] text-white font-pixel text-[11px] leading-5 text-center tracking-normal"
            >
              {{ notificationCount > 99 ? '99+' : notificationCount }}
            </span>
          </NuxtLink>
        </div>
      </div>
    </nav>

    <!-- Les vues applicatives vivent dans la colonne de la grille (traits
         latéraux sur toute la hauteur) ; les pages publiques et
         d'authentification restent pleine largeur et posent leurs propres
         sections `.gsec > .gcol`. -->
    <main v-if="fullBleed" class="flex-grow pt-16 print:pt-0">
      <slot />
    </main>
    <main v-else class="flex-grow flex flex-col pt-16 px-4 print:p-0">
      <div class="gcol gcol--plain flex-1 print:max-w-none print:border-0" :style="colStyle">
        <slot />
      </div>
    </main>

    <!-- Dock apprenant : navigation de Suivi et choix de l'apprenant suivi.
         Desktop uniquement (le menu burger garde ses liens), hors pages
         marketing et d'authentification. -->
    <LearnerDock v-if="dock && loggedIn" />

    <!-- ============== FOOTER ============== -->
    <!-- Une seule ligne en libellé pixel, dans la grille. Les pages vitrines y
         ajoutent l'accroche ; l'application, son numéro de version. -->
    <footer class="gsec mt-auto print:hidden">
      <div
        class="gcol flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-[var(--px-pad)] py-5"
        :style="colStyle"
      >
        <span class="px-label">© 2026 Alternup</span>
        <span v-if="marketingFooter" class="px-label">
          Le suivi des alternants et des stagiaires réinventé
        </span>
        <span v-else class="px-label">v{{ appVersion }}</span>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { landingPageFor } from '~/shared/utils/auth-redirect'

/**
 * Coquille commune des layouts (nav fixe, footer, dock) : chaque layout fournit
 * ses liens via les slots `#links` (desktop, des <AppNavLink>) et `#mobile-links` (menu burger)
 * et règle le rendu via les props.
 */
const props = withDefaults(
  defineProps<{
    /** Contenu pleine largeur (pages marketing et d'authentification). */
    fullBleed?: boolean
    /** Footer marketing complet plutôt que le footer minimal. */
    marketingFooter?: boolean
    /** Affiche le dock apprenant (coin bas-droit) quand connecté. */
    dock?: boolean
  }>(),
  { fullBleed: false, marketingFooter: false, dock: false }
)

const config = useRuntimeConfig()
const appVersion = config.public.appVersion

const { loggedIn, user, clear: clearSession } = useUserSession()

// Le logo mène au landing de l'espace du rôle connecté, sinon à l'accueil.
const homeLink = computed(() =>
  loggedIn.value && user.value ? landingPageFor(user.value.role) : '/'
)

// Largeur de la colonne de grille : 80rem sur les pages vitrines (celle du
// portfolio), toute la largeur utile dans l'application (`--container-7xl`).
const colStyle = computed(() =>
  props.fullBleed ? undefined : { '--gcol-max': 'var(--container-7xl)' }
)

// Style commun des liens du menu mobile, partagé avec les layouts via le slot.
const mobileLinkClass = 'mnu-link'

// Compteur du centre de notifications, alimenté par <NotificationBell /> (nav
// desktop) et réutilisé tel quel dans le menu mobile — aucune requête en double.
const notificationCount = useNotificationCountState()

const route = useRoute()

// Menu du compte (nav) : profil + bascule vitrine/tableau de bord, puis
// déconnexion en rouge. Depuis une page vitrine, on propose de rejoindre le
// tableau de bord du rôle connecté ; depuis l'espace applicatif, de revenir
// à la page vitrine.
const isShowcasePage = computed(() => route.path === '/' || route.path === '/features')
const accountItems = computed(() => [
  [
    // Onboarding passé mais pas terminé : entrée en tête du menu, en pastille
    // jaune de marque (texte noir : du jaune sur blanc serait illisible),
    // jusqu'à l'envoi du questionnaire.
    ...(user.value && user.value.onboarding !== 'done'
      ? [{
          label: 'Onboarding',
          icon: 'i-lucide-sparkles',
          to: '/onboarding',
          class: 'bg-[var(--ui-primary)] text-black font-medium data-highlighted:text-black data-highlighted:before:bg-black/5',
          ui: { itemLeadingIcon: 'text-black group-data-highlighted:text-black' }
        }]
      : []),
    { label: 'Mon compte', icon: 'i-lucide-user', to: '/account' },
    isShowcasePage.value
      ? { label: 'Tableau de bord', icon: 'i-lucide-layout-dashboard', to: user.value ? landingPageFor(user.value.role) : '/' }
      : { label: 'Page vitrine', icon: 'i-lucide-globe', to: '/' }
  ],
  [{ label: 'Déconnexion', icon: 'i-lucide-log-out', color: 'error' as const, onSelect: () => onLogout() }]
])

const colorMode = useColorMode()
const isDark = computed(() => colorMode.value === 'dark')
function toggleColorMode() {
  colorMode.preference = isDark.value ? 'light' : 'dark'
}

const loggingOut = ref(false)
const mobileOpen = ref(false)

function closeMobile() {
  mobileOpen.value = false
}

watch(() => route.fullPath, () => { mobileOpen.value = false })

async function onLogout() {
  loggingOut.value = true
  try {
    await $fetch('/api/auth/logout', { method: 'POST' })
    await clearSession()
    await navigateTo('/login')
  } finally {
    loggingOut.value = false
  }
}
</script>
