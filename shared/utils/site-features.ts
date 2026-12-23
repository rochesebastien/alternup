/**
 * Fonctionnalités présentées sur le site public (page /features), et leur filtre par
 * profil. Les identifiants servent d'ancres : l'accueil et le pied de page y renvoient.
 */
export type FeatureProfile = 'toutes' | 'tuteurs' | 'apprenants'

export interface SiteFeature {
  id: string
  title: string
  text: string
  /** Absent : la fonctionnalité concerne les deux profils. */
  only?: Exclude<FeatureProfile, 'toutes'>
}

export interface SiteFeatureGroup {
  id: string
  title: string
  features: SiteFeature[]
}

export const FEATURE_PROFILES: { id: FeatureProfile; label: string }[] = [
  { id: 'toutes', label: 'Toutes' },
  { id: 'tuteurs', label: 'Tuteurs' },
  { id: 'apprenants', label: 'Alternants et stagiaires' }
]

export const FEATURE_GROUPS: SiteFeatureGroup[] = [
  {
    id: 'suivre',
    title: 'Suivre ses alternants',
    features: [
      { id: 'tableau-de-bord', title: 'Tableau de bord des alternants', text: 'Vous voyez tous vos alternants et stagiaires sur une page.', only: 'tuteurs' },
      { id: 'alertes', title: 'Alertes de décrochage', text: 'Un score vous aide à repérer un alternant en difficulté.', only: 'tuteurs' },
      { id: 'livret', title: 'Livret de l’alternant', text: 'Chaque apprenant a une page qui regroupe tout son suivi.', only: 'tuteurs' },
      { id: 'annonces', title: 'Annonces', text: 'Vous envoyez un message à tous vos alternants.', only: 'tuteurs' },
      { id: 'invitations', title: 'Invitations et rattachement', text: 'L’apprenant rejoint votre espace avec un lien.', only: 'tuteurs' }
    ]
  },
  {
    id: 'documents',
    title: 'Visites, rapports et bulletins',
    features: [
      { id: 'visites', title: 'Visites planifiées et tracées', text: 'Vous retrouvez le compte rendu de chaque visite.' },
      { id: 'rapports', title: 'Rapports d’étape en ligne', text: 'L’alternant rédige son rapport en ligne et le tuteur le valide.' },
      { id: 'bulletins', title: 'Bulletins et périodes', text: 'Le tuteur et l’alternant signent le bulletin en ligne.' }
    ]
  },
  {
    id: 'progression',
    title: 'Compétences et progression',
    features: [
      { id: 'competences', title: 'Grilles de compétences', text: 'Vous évaluez les compétences au fil du parcours.' },
      { id: 'evolution', title: 'Mon évolution', text: 'L’alternant voit ses progrès sur une page.', only: 'apprenants' }
    ]
  },
  {
    id: 'quotidien',
    title: 'Le quotidien partagé',
    features: [
      { id: 'calendrier', title: 'Calendrier partagé', text: 'Vous y retrouvez les visites, les cours et les échéances.' },
      { id: 'messagerie', title: 'Messagerie intégrée', text: 'Le tuteur et l’alternant s’écrivent depuis leur espace.' },
      { id: 'presences', title: 'Présences et assiduité', text: 'Vous pointez les présences et justifiez les absences.' },
      { id: 'missions', title: 'Projets et missions', text: 'Vous suivez l’avancement de chaque mission.' },
      { id: 'notifications', title: 'Notifications et rappels', text: 'Vous êtes prévenu des échéances à venir.' }
    ]
  },
  {
    id: 'alternant',
    title: 'Espace alternant et stagiaire',
    features: [
      { id: 'offres', title: 'Veille d’offres d’alternance', text: 'De nouvelles offres arrivent chaque nuit.', only: 'apprenants' },
      { id: 'mon-tuteur', title: 'Mon tuteur', text: 'L’alternant sait qui le suit et comment le joindre.', only: 'apprenants' },
      { id: 'cours', title: 'Cours et notes personnelles', text: 'Vous gardez vos notes avec chaque cours.', only: 'apprenants' }
    ]
  }
]

/** Profil demandé par l'URL (`?profil=tuteurs`) ; toute autre valeur montre tout. */
export function profileFromQuery(value: unknown): FeatureProfile {
  return value === 'tuteurs' || value === 'apprenants' ? value : 'toutes'
}

/** Rubriques d'un profil, sans les fonctionnalités de l'autre ni les rubriques vides. */
export function featureGroupsFor(profile: FeatureProfile): SiteFeatureGroup[] {
  if (profile === 'toutes') return FEATURE_GROUPS
  return FEATURE_GROUPS.map((group) => ({
    ...group,
    features: group.features.filter(({ only }) => !only || only === profile)
  })).filter((group) => group.features.length > 0)
}
