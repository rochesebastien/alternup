export interface AccountMenuItem {
  label: string
  icon: string
  to?: string
  onSelect?: () => void
  destructive?: boolean
  class?: string
}

/**
 * Menu du compte de la barre latérale (espaces connectés) : onboarding à terminer,
 * profil, page vitrine, puis déconnexion.
 */
export function useAccountMenu() {
  const { user, clear: clearSession } = useUserSession()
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

  const items = computed<AccountMenuItem[][]>(() => [
    [
      // Onboarding passé mais pas terminé : entrée en tête du menu, en pastille
      // jaune de marque (texte noir : du jaune sur blanc serait illisible),
      // jusqu'à l'envoi du questionnaire.
      ...(user.value && user.value.onboarding !== 'done'
        ? [{
            label: 'Onboarding',
            icon: 'i-pixel-sparkles-solid',
            to: '/onboarding',
            class: 'bg-primary text-primary-foreground font-medium focus:bg-primary focus:text-primary-foreground focus:brightness-95 [&_.iconify]:text-primary-foreground!'
          }]
        : []),
      { label: 'Mon compte', icon: 'i-pixel-user-solid', to: '/account' },
      { label: 'Page vitrine', icon: 'i-pixel-globe-solid', to: '/' }
    ],
    [{ label: 'Déconnexion', icon: 'i-pixel-logout-solid', destructive: true, onSelect: () => logout() }]
  ])

  return { items, loggingOut }
}
