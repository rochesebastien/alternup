import { describe, expect, it } from 'vitest'
import { FEATURE_GROUPS, featureGroupsFor, profileFromQuery } from '~/shared/utils/site-features'

const ids = (profile: Parameters<typeof featureGroupsFor>[0]) =>
  featureGroupsFor(profile).flatMap((group) => group.features.map((feature) => feature.id))

describe('featureGroupsFor', () => {
  it("retire les fonctionnalités de l'autre profil et garde les communes", () => {
    expect(ids('tuteurs')).toEqual(expect.arrayContaining(['alertes', 'visites']))
    expect(ids('tuteurs')).not.toContain('offres')
    expect(ids('apprenants')).toEqual(expect.arrayContaining(['offres', 'visites']))
    expect(ids('apprenants')).not.toContain('alertes')
  })

  it('ne laisse aucune rubrique vide', () => {
    expect(featureGroupsFor('tuteurs').map((group) => group.id)).not.toContain('alternant')
    expect(featureGroupsFor('apprenants').map((group) => group.id)).not.toContain('suivre')
  })

  it('a des ancres uniques, rubriques comprises', () => {
    const anchors = FEATURE_GROUPS.flatMap((group) => [group.id, ...group.features.map((feature) => feature.id)])
    expect(new Set(anchors).size).toBe(anchors.length)
  })
})

it("profileFromQuery ignore une valeur inconnue ou répétée dans l'URL", () => {
  expect(profileFromQuery('tuteurs')).toBe('tuteurs')
  expect(profileFromQuery('admin')).toBe('toutes')
  expect(profileFromQuery(['tuteurs', 'apprenants'])).toBe('toutes')
  expect(profileFromQuery(undefined)).toBe('toutes')
})
