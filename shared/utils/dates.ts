/**
 * Dates courtes de l'interface, à l'heure de Paris : le serveur (en UTC) et le
 * navigateur doivent produire le même texte, sinon l'hydratation diverge.
 */
const TZ = 'Europe/Paris'

const day = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: TZ })
const dayYear = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric', timeZone: TZ })
const dayLong = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ })
const hour = new Intl.DateTimeFormat('fr-FR', { hour: 'numeric', minute: '2-digit', hour12: false, timeZone: TZ })

type DateInput = string | Date

/** Le premier du mois s'écrit « 1er », ce qu'`Intl` ne fait pas. */
const ordinal = (text: string) => text.replace(/^1 /, '1er ')

const yearOf = (value: Date) => dayYear.formatToParts(value).find((p) => p.type === 'year')?.value

/** « 12 déc. », ou « 12 déc. 2025 » si l'année n'est pas celle de `now`. */
export function formatDay(value: DateInput, now: Date = new Date()): string {
  const date = new Date(value)
  return ordinal((yearOf(date) === yearOf(now) ? day : dayYear).format(date))
}

/** « Aujourd'hui », « Hier », sinon `formatDay`. */
export function formatDayRelative(value: DateInput, now: Date = new Date()): string {
  const date = dayYear.format(new Date(value))
  if (date === dayYear.format(now)) return "Aujourd'hui"
  if (date === dayYear.format(new Date(now.getTime() - 86_400_000))) return 'Hier'
  return formatDay(value, now)
}

/** « 12 décembre 2026 ». */
export function formatDayLong(value: DateInput): string {
  return ordinal(dayLong.format(new Date(value)))
}

/** « 14 h », « 9 h 30 ». */
export function formatHourFr(value: DateInput): string {
  const parts = hour.formatToParts(new Date(value))
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  const minutes = get('minute')
  return `${Number(get('hour'))} h${minutes === '00' ? '' : ` ${minutes}`}`
}

/** Jour et mois séparés, pour la tuile de date (« 24 » / « déc. »). */
export function dayTile(value: DateInput): { day: string; month: string } {
  const parts = day.formatToParts(new Date(value))
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return { day: get('day'), month: get('month') }
}
