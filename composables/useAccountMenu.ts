import { landingPageFor } from '~/shared/utils/auth-redirect'

export interface AccountMenuItem {
  label: string
  icon: string
  to?: string
  onSelect?: () => void
  destructive?: boolean
  class?: string
}

/**
 * Menu du compte, partagé par la barre du haut (pages vitrines) et la barre
 * latérale (espaces connectés) : onboarding à terminer, profil, bascule
 * vitrine / tableau de bord, puis déconnexion.
 */
export function useAccountMenu() {
  const { user, clear: clearSession } = useUserSession()
  const route = useRoute()
  const loggingOut = ref(false)

  async function logout() {
    loggingOut.value = true
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
      await clearSession()
      await navigateTo('/login')
    } finally {
      loggingOut.value = false
    }
  }

  // Depuis une page vitrine, on propose de rejoindre le tableau de bord du rôle
  // connecté ; depuis l'espace applicatif, de revenir à la page vitrine.
  const isShowcasePage = computed(() => route.path === '/' || route.path === '/features')

  const items = computed<AccountMenuItem[][]>(() => [
    [
      // Onboarding passé mais pas terminé : entrée en tête du menu, en pastille
      // jaune de marque (texte noir : du jaune sur blanc serait illisible),
      // jusqu'à l'envoi du questionnaire.
      ...(user.value && user.value.onboarding !== 'done'
        ? [{
            label: 'Onboarding',
            icon: 'i-lucide-sparkles',
            to: '/onboarding',
            class: 'bg-primary text-primary-foreground font-medium focus:bg-primary focus:text-primary-foreground focus:brightness-95 [&_.iconify]:text-primary-foreground!'
          }]
        : []),
      { label: 'Mon compte', icon: 'i-lucide-user', to: '/account' },
      isShowcasePage.value
        ? { label: 'Tableau de bord', icon: 'i-lucide-layout-dashboard', to: user.value ? landingPageFor(user.value.role) : '/' }
        : { label: 'Page vitrine', icon: 'i-lucide-globe', to: '/' }
    ],
    [{ label: 'Déconnexion', icon: 'i-lucide-log-out', destructive: true, onSelect: () => logout() }]
  ])

  return { items, loggingOut }
}
