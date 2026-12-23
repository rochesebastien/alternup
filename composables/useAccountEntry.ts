import { landingPageFor } from '~/shared/utils/auth-redirect'

/**
 * Porte d'entrée de l'application vue du site public : créer un compte pour un
 * visiteur, rejoindre son espace une fois connecté.
 */
export function useAccountEntry() {
  const { loggedIn, user } = useUserSession()

  const entry = computed(() =>
    loggedIn.value && user.value
      ? { to: landingPageFor(user.value.role), label: 'Ouvrir mon espace', short: 'Mon espace' }
      : { to: '/register', label: 'Créer mon compte', short: 'Créer un compte' }
  )

  return { entry, loggedIn, user }
}
