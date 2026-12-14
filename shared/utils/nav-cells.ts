/**
 * Pixels de survol des liens de la barre de navigation (effet repris du
 * portfolio) : 7 lignes × 22 colonnes de 10 px, centrées en bas du lien, rangées
 * colonne par colonne (index % 7 = ligne depuis le haut).
 *
 * Au survol, un arc de pixels jaunes monte du centre-bas, rien sur les bords.
 * Sur la page courante, le lien se remplit entièrement, l'arc s'étendant vers
 * l'extérieur. Le tirage est à graine fixe : même dessin au rendu serveur et au
 * rendu client (pas d'écart d'hydratation), à chaque visite et sur chaque lien.
 */
export interface NavCell {
  /** Délai d'apparition au survol. */
  d: string
  /** Délai du remplissage de la page courante. */
  fd: string
  /** Part de jaune de la cellule, par paliers. */
  lv: string
}

export const NAV_CELL_ROWS = 7
export const NAV_CELL_COLS = 22
const LEVELS = [0, 10, 22, 36, 52, 72, 100] as const

export function buildNavCells(): NavCell[] {
  let seed = 7
  const rnd = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  // Bruit par blocs de 2×2 : sans lui l'arc serait un dégradé trop propre.
  const noise = new Map<string, number>()

  return Array.from({ length: NAV_CELL_ROWS * NAV_CELL_COLS }, (_, i) => {
    const fromBottom = NAV_CELL_ROWS - 1 - (i % NAV_CELL_ROWS)
    const col = Math.floor(i / NAV_CELL_ROWS)
    const dx = Math.abs(col + 0.5 - NAV_CELL_COLS / 2)
    const key = `${col >> 1}:${fromBottom >> 1}`
    let blockNoise = noise.get(key)
    if (blockNoise === undefined) {
      blockNoise = rnd() - 0.5
      noise.set(key, blockNoise)
    }
    const u = dx / 8
    const h = u < 1 ? 3.4 * Math.sqrt(1 - u * u) : 0
    let lv = 0
    if (fromBottom < h) {
      const heat = (h - fromBottom) / 2.2 + blockNoise * 0.35 + (rnd() - 0.5) * 0.1
      const step = Math.max(0, Math.min(LEVELS.length - 1, Math.floor(heat * LEVELS.length)))
      lv = LEVELS[step] ?? 0
    }
    const r = Math.hypot(dx, fromBottom)
    return {
      d: `${Math.round(r * 26 + rnd() * 40)}ms`,
      fd: `${Math.round(150 + r * 42 + rnd() * 60)}ms`,
      lv: `${lv}%`
    }
  })
}

export const NAV_CELLS: NavCell[] = buildNavCells()
