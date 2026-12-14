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
          { label: 'Tableau de bord', icon: 'i-lucide-layout-dashboard', to: '/tuteur/dashboard' },
          { label: 'Alternants', icon: 'i-lucide-users', to: '/tuteur/alternants' },
          { label: 'Projets', icon: 'i-lucide-folder-kanban', to: '/tuteur/projects' },
          { label: 'Calendrier', icon: 'i-lucide-calendar', to: '/tuteur/calendar' },
          { label: 'Offres', icon: 'i-lucide-briefcase', to: '/tuteur/offres' }
        ]
      : [
          { label: 'Tableau de bord', icon: 'i-lucide-layout-dashboard', to: '/alternant/dashboard' },
          { label: 'Cours', icon: 'i-lucide-book-open', to: '/alternant/courses' },
          { label: 'Missions', icon: 'i-lucide-list-checks', to: '/alternant/missions' },
          { label: 'Calendrier', icon: 'i-lucide-calendar', to: '/alternant/calendar' },
          { label: 'Mon évolution', icon: 'i-lucide-trending-up', to: '/alternant/evolution' },
          { label: 'Mon tuteur', icon: 'i-lucide-user-round', to: '/alternant/tuteur' },
          { label: 'Offres', icon: 'i-lucide-briefcase', to: '/alternant/offres' }
        ]
  )

  const suivi = computed<SpaceNavItem[]>(() => [
    { label: 'Présences', icon: 'i-lucide-clipboard-check', to: `${space.value}/presences` },
    { label: 'Rapports', icon: 'i-lucide-file-text', to: `${space.value}/rapports` },
    { label: 'Bulletins', icon: 'i-lucide-graduation-cap', to: `${space.value}/bulletins` },
    { label: 'Compétences', icon: 'i-lucide-target', to: `${space.value}/competences` },
    { label: 'Visites', icon: 'i-lucide-map-pin', to: `${space.value}/visites` },
    { label: 'Annonces', icon: 'i-lucide-megaphone', to: `${space.value}/annonces` },
    { label: 'Messages', icon: 'i-lucide-mail', to: `${space.value}/messages` }
  ])

  const route = useRoute()
  function isActive(to: string): boolean {
    return route.path === to || route.path.startsWith(`${to}/`)
  }

  return { isTutor, main, suivi, isActive }
}
