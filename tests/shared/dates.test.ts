import { describe, expect, it } from 'vitest'
import { dayTile, formatDay, formatDayLong, formatDayRelative, formatHourFr } from '~/shared/utils/dates'

const now = new Date('2026-12-23T12:00:00Z')

describe('dates courtes', () => {
  it('n’écrit l’année que si elle diffère', () => {
    expect(formatDay('2026-12-12T09:00:00Z', now)).toBe('12 déc.')
    expect(formatDay('2025-12-12T09:00:00Z', now)).toBe('12 déc. 2025')
  })

  it('compte à l’heure de Paris, pas en UTC', () => {
    expect(formatDay('2026-12-31T23:30:00Z', now)).toBe('1er janv. 2027')
    expect(formatDayLong('2026-07-14T22:30:00Z')).toBe('15 juillet 2026')
    expect(dayTile('2026-12-23T23:30:00Z')).toEqual({ day: '24', month: 'déc.' })
  })

  it('nomme aujourd’hui et hier, à l’heure de Paris', () => {
    expect(formatDayRelative('2026-12-22T23:30:00Z', now)).toBe("Aujourd'hui")
    expect(formatDayRelative('2026-12-22T09:00:00Z', now)).toBe('Hier')
    expect(formatDayRelative('2026-12-21T09:00:00Z', now)).toBe('21 déc.')
  })

  it('écrit l’heure à la française', () => {
    expect(formatHourFr('2026-12-23T13:00:00Z')).toBe('14 h')
    expect(formatHourFr('2026-12-23T08:30:00Z')).toBe('9 h 30')
    expect(formatHourFr('2026-12-22T23:05:00Z')).toBe('0 h 05')
  })
})
