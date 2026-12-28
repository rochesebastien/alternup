/**
 * Dessins en pixels du site public (docs/design.md, « Pixels ») : pictogrammes,
 * mosaïques et vague du logo. Même tracé au rendu serveur et au rendu client.
 */

/** Pictogrammes de Pixel Icon Library (HackerNoon), affichés dans leur version pleine. */
export type PixelIconName =
  | 'bell'
  | 'book-bookmark'
  | 'briefcase'
  | 'calender'
  | 'check-box'
  | 'check-list'
  | 'envelope'
  | 'exclamation-triangle'
  | 'graduation-cap'
  | 'location-pin'
  | 'message-dots'
  | 'moon'
  | 'notebook'
  | 'trending'
  | 'trophy'

/**
 * Enveloppe convexe des pictogrammes qui tombent (lib/falling-icons.ts), relevée sur
 * leur dessin de 24 × 24 : c'est le contour qui touche les marches.
 */
export const ICON_HULLS = {
  'book-bookmark': [[2, 3], [4, 1], [21, 1], [22, 2], [22, 22], [21, 23], [4, 23], [2, 21]],
  'briefcase': [[1, 7], [2, 6], [8, 2], [16, 2], [22, 6], [23, 7], [23, 21], [22, 22], [2, 22], [1, 21]],
  'calender': [[1, 5], [2, 4], [6, 1], [18, 1], [22, 4], [23, 5], [23, 22], [22, 23], [2, 23], [1, 22]],
  'graduation-cap': [[1, 8], [2, 7], [4, 6], [11, 3], [13, 3], [20, 6], [22, 7], [23, 8], [23, 9], [19, 18], [17, 20], [15, 21], [1, 21]],
  'message-dots': [[1, 2], [2, 1], [22, 1], [23, 2], [23, 18], [22, 19], [9, 23], [8, 23], [2, 19], [1, 18]],
  'notebook': [[1, 5], [5, 1], [21, 1], [23, 3], [23, 21], [21, 23], [5, 23], [1, 19]]
} as const satisfies Partial<Record<PixelIconName, readonly (readonly [number, number])[]>>

export type FallingIconName = keyof typeof ICON_HULLS

// ── Mosaïques ────────────────────────────────────────────────────────────────

export type MosaicTone = 'yellow' | 'pale' | 'ink' | 'grey'

/** Dégradé de chaque ton, du creux à la crête. `bias` > 1 élargit les creux. */
const MOSAICS: Record<MosaicTone, { stops: string[]; bias: number }> = {
  yellow: { stops: ['#E6CD00', '#F1DE02', '#F9EA1A', '#FFF780', '#FFFDE0'], bias: 1.25 },
  pale: { stops: ['#F1DE02', '#FFF34D', '#FFF780', '#FFFAA8', '#FFFDD0'], bias: 0.9 },
  ink: { stops: ['#0C0C0D', '#161615', '#4A4300', '#D9C800', '#FFF34D'], bias: 1.1 },
  // Suit le thème : seul ton posé derrière du texte de l'application.
  grey: { stops: ['var(--ui-bg-accented)', 'var(--ui-bg-muted)', 'var(--ui-bg-elevated)'], bias: 1 }
}

/** Nombre de teintes : assez pour un fondu, assez peu pour garder des plages d'un tenant. */
const SHADES = 24

export interface Mosaic {
  cols: number
  rows: number
  /** Une teinte par chemin ; ensemble, ils couvrent toute la grille. */
  paths: { fill: string; d: string }[]
}

/**
 * Dégradé ondulé, ramené à une grille de cases unies. Tirage à graine fixe : même dessin
 * au serveur et au client.
 */
export function mosaic(seed: number, tone: MosaicTone, options: { cols?: number; rows?: number } = {}): Mosaic {
  const { stops, bias } = MOSAICS[tone]
  const { cols = 36, rows = 24 } = options
  let state = seed
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
  // Les premiers tirages de graines voisines se ressemblent.
  for (let i = 0; i < 4; i++) random()

  const angle = (0.2 + random() * 0.6) * (random() < 0.5 ? -1 : 1) + Math.PI / 2
  const frequency = 0.75 + random() * 0.45
  const [p1, p2, p3, p4] = [random(), random(), random(), random()].map((r) => r * Math.PI * 2) as [number, number, number, number]
  const scale = Math.max(cols, rows)

  const level = (x: number, y: number) => {
    const u = (x + 0.5) / scale
    const v = (y + 0.5) / scale
    const warp = 0.14 * Math.sin(5 * u + p1) + 0.11 * Math.sin(6.5 * v + p2) + 0.06 * Math.sin(10 * (u + v) + p3)
    const wave = 0.5 + 0.5 * Math.cos(2 * Math.PI * frequency * (u * Math.cos(angle) + v * Math.sin(angle) + warp) + p4)
    let value = wave ** bias
    // Sur le ton noir, le jaune reste aux bords : un pictogramme blanc se pose au centre.
    if (tone === 'ink') {
      const edge = Math.max(Math.abs((2 * x + 1) / cols - 1), Math.abs((2 * y + 1) / rows - 1))
      value *= Math.min(1, 0.3 + 0.8 * edge ** 3)
    }
    return Math.round(value * (SHADES - 1))
  }

  const byShade = new Map<number, string>()
  for (let y = 0; y < rows; y++) {
    let x = 0
    while (x < cols) {
      const shade = level(x, y)
      let end = x + 1
      while (end < cols && level(end, y) === shade) end++
      byShade.set(shade, `${byShade.get(shade) ?? ''}M${x} ${y}h${end - x}v1h-${end - x}z`)
      x = end
    }
  }

  const fill = (shade: number) => {
    const at = (shade / (SHADES - 1)) * (stops.length - 1)
    const i = Math.min(Math.floor(at), stops.length - 2)
    return `color-mix(in srgb, ${stops[i + 1]} ${Math.round((at - i) * 100)}%, ${stops[i]})`
  }
  return { cols, rows, paths: [...byShade].map(([shade, d]) => ({ fill: fill(shade), d })) }
}

// ── Vague ────────────────────────────────────────────────────────────────────

/** Le « nu » du logo, redessiné sur une grille de 14 × 12. */
const WAVE = `
..####........
.######.......
###..###......
##....##......
##....##....##
##....##....##
##....##....##
##....##....##
......##....##
......###..###
.......######.
........####..
`.trim().split('\n')

export const WAVE_COLS = 14
export const WAVE_ROWS = 12

/** Pixels de la vague ; `shade` (0 à 3) choisit la teinte prise au survol. */
export const WAVE_PIXELS = WAVE.flatMap((row, y) =>
  [...row].flatMap((char, x) =>
    char === '#' ? [{ x, y, shade: [0, 0, 1, 0, 2, 0, 3][(x * 5 + y * 11 + x * y) % 7] ?? 0 }] : []
  )
)
