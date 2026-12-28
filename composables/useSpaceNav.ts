import { Role } from '~/shared/utils/enums'
import { spacePrefixFor } from '~/shared/utils/auth-redirect'

export interface SpaceNavItem {
  label: string
  icon: string
  to: string
}

/**
 * Liens de la barre latérale, selon le rôle de session : les modules de
 * l'espace, puis les sept pages de Suivi (communes aux deux espaces, préfixées
 * par l'espace du rôle). Source unique : la barre latérale desktop et son
 * tiroir mobile lisent la même liste.
 */
export function useSpaceNav() {
  const { user } = useUserSession()

  const isTutor = computed(() => user.value?.role === Role.Tutor)
  const space = computed(() => (user.value ? spacePrefixFor(user.value.role) : '/alternant'))

  const main = computed<SpaceNavItem[]>(() =>
    isTutor.value
      ? [
          { label: 'Tableau de bord', icon: 'i-pixel-grid-solid', to: '/tuteur/dashboard' },
          { label: 'Alternants', icon: 'i-pixel-users-solid', to: '/tuteur/alternants' },
          { label: 'Projets', icon: 'i-pixel-folder-solid', to: '/tuteur/projects' },
          { label: 'Calendrier', icon: 'i-pixel-calendar-alt-solid', to: '/tuteur/calendar' },
          { label: 'Offres', icon: 'i-pixel-briefcase-solid', to: '/tuteur/offres' }
        ]
      : [
          { label: 'Tableau de bord', icon: 'i-pixel-grid-solid', to: '/alternant/dashboard' },
          { label: 'Cours', icon: 'i-pixel-book-bookmark-solid', to: '/alternant/courses' },
          { label: 'Missions', icon: 'i-pixel-check-list-solid', to: '/alternant/missions' },
          { label: 'Calendrier', icon: 'i-pixel-calendar-alt-solid', to: '/alternant/calendar' },
          { label: 'Mon évolution', icon: 'i-pixel-trending-solid', to: '/alternant/evolution' },
          { label: 'Mon tuteur', icon: 'i-pixel-user-solid', to: '/alternant/tuteur' },
          { label: 'Offres', icon: 'i-pixel-briefcase-solid', to: '/alternant/offres' }
        ]
  )

  const suivi = computed<SpaceNavItem[]>(() => [
    { label: 'Présences', icon: 'i-pixel-check-box-solid', to: `${space.value}/presences` },
    { label: 'Rapports', icon: 'i-pixel-notebook-solid', to: `${space.value}/rapports` },
    { label: 'Bulletins', icon: 'i-pixel-graduation-cap-solid', to: `${space.value}/bulletins` },
    { label: 'Compétences', icon: 'i-pixel-trophy-solid', to: `${space.value}/competences` },
    { label: 'Visites', icon: 'i-pixel-location-pin-solid', to: `${space.value}/visites` },
    { label: 'Annonces', icon: 'i-pixel-bullhorn-solid', to: `${space.value}/annonces` },
    { label: 'Messages', icon: 'i-pixel-envelope-solid', to: `${space.value}/messages` }
  ])

  const route = useRoute()
  function isActive(to: string): boolean {
    return route.path === to || route.path.startsWith(`${to}/`)
  }

  return { isTutor, main, suivi, isActive }
}
