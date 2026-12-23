/**
 * Dessins en pixels du site public (docs/design.md, « Pixels ») : pictogrammes,
 * mosaïques et vague du logo. Tout est du texte transformé en chemins SVG : aucun
 * fichier image, et le même tracé au rendu serveur et au rendu client.
 */

/** k encre, y jaune, l jaune clair, d jaune foncé, w fond, g gris, point = vide. */
export type PixelTone = 'k' | 'y' | 'l' | 'd' | 'w' | 'g'

export const PIXEL_ICONS = {
  cal: `
..kk......kk..
kkkkkkkkkkkkkk
kyylyyyyyylyyk
kyyyyyyyyyyyyk
kkkkkkkkkkkkkk
kwwwwwwwwwwwwk
kwggwggwggwwwk
kwggwggwggwwwk
kwwwwwwwwwwwwk
kwggwyywggwwwk
kwggwyywggwwwk
kwwwwwwwwwwwwk
kkkkkkkkkkkkkk
`,
  check: `
....kkkk....
.kkkyyyykkk.
.kyyyyyyyyk.
.kkkkkkkkkk.
.kwwwwwwwwk.
.kwwwwwwkwk.
.kwwwwwkkwk.
.kwkwwkkwwk.
.kwkkkkwwwk.
.kwwkkwwwwk.
.kwwwwwwwwk.
.kkkkkkkkkk.
`,
  doc: `
kkkkkkkkk...
kwwwwwwkkk..
kwwwwwwkykk.
kwggggwkyykk
kwwwwwwkkkkk
kwgggggggwwk
kwwwwwwwwwwk
kwgggggggwwk
kwwwwwwwwwwk
kwggggwwyywk
kwwwwwyyyywk
kwwwwwwyywwk
kkkkkkkkkkkk
`,
  cap: `
.......kk.......
.....kkyykk.....
...kkylyyyykk...
.kkylyyyyyyyykk.
kylyyyyyyyyyyyyk
.kkyyyyyyyyyykk.
...kkyyyyyykkk..
...kdkkyykkdkk..
...kdddkkdddkk..
...kddddddddkk..
...kddddddddkyy.
....kkkkkkkk.yy.
`,
  case: `
.....kkkkkk.....
....kk....kk....
....k......k....
kkkkkkkkkkkkkkkk
kylyyyyyyyyyyyyk
kyyyyyyyyyyyyyyk
kyyyyykkkkyyyyyk
kkkkkkkwwkkkkkkk
kdddddkwwkdddddk
kddddddkkddddddk
kddddddddddddddk
kddddddddddddddk
kkkkkkkkkkkkkkkk
`,
  chat: `
.kkkkkkkkkkkk..
kylyyyyyyyyyyk.
kyyyyyyyyyyyyk.
kyyyyyyyyyyyyk.
kyykkykkykkyyk.
kyykkykkykkyyk.
kyyyyyyyyyyyyk.
kyyyyyyyyyyyyk.
.kkkyyykkkkkk..
...kyykk.......
...kyk.........
...kk..........
`,
  pin: `
...kkkkkk...
..kylyyyyk..
.kylyyyyyyk.
kyyykkkkyyyk
kyykwwwwkyyk
kyykwwwwkyyk
kyyykkkkyyyk
.kyyyyyyyyk.
..kyyyyyyk..
...kyyyyk...
....kyyk....
.....kk.....
`,
  alert: `
.......kk.......
......kyyk......
......kyyk......
.....klyyyk.....
.....kykkyk.....
....klykkyyk....
....kyykkyyk....
...klyykkyyyk...
...kyyyyyyyyk...
..klyyykkyyyyk..
..kyyyykkyyyyk..
.kyyyyyyyyyyyyk.
.kkkkkkkkkkkkkk.
`,
  moon: `
.....kkkk...
...kkyyk....
..kylyk.....
.kylyk...w..
.kyyyk......
kylyyk......
kyyyyyk....k
kyyyyyykkkkk
.kyyyyyyyyyk
.kyyyyyyyyk.
..kkyyyykk..
....kkkk....
`,
  target: `
....kkkkkk....
..kkyyyyyykk..
.kyyyyyyyyyyk.
.kyykkkkkkyyk.
kyykwwwwwwkyyk
kyykwwkkwwkyyk
kyykwkyykwkyyk
kyykwkyykwkyyk
kyykwwkkwwkyyk
kyykwwwwwwkyyk
.kyykkkkkkyyk.
.kyyyyyyyyyyk.
..kkyyyyyykk..
....kkkkkk....
`,
  book: `
.kkkkkk.kkkkkk.
kwwwwwwkwwwwwwk
kwggggwkwggggwk
kwwwwwwkwwwwwwk
kwggggwkwggggwk
kwwwwwwkwwwwwwk
kwgggwwkwyywwwk
kwwwwwwkwyywwwk
kkkkkkwkwkkkkkk
kyyyyykkkyyyyyk
kkkkkkkkkkkkkkk
`,
  mail: `
kkkkkkkkkkkkkk
kkyyyyyyyyyykk
kykyyyyyyyykyk
kyykyyyyyykyyk
kyyykyyyykyyyk
kyyyykkkkyyyyk
kyyykyyyykyyyk
kyykyyyyyykyyk
kykyyyyyyyykyk
kkkkkkkkkkkkkk
`,
  bell: `
......kk......
....kkyykk....
...kylyyyyk...
..kylyyyyyyk..
..kylyyyyyyk..
..kyyyyyyyyk..
..kyyyyyyyyk..
.kyyyyyyyyyyk.
kyyyyyyyyyyyyk
kkkkkkkkkkkkkk
.....kddk.....
......kk......
`
} as const

export type PixelIconName = keyof typeof PIXEL_ICONS

export interface PixelDrawing {
  width: number
  height: number
  /** Un chemin par teinte : quelques nœuds SVG, quel que soit le nombre de pixels. */
  paths: { tone: PixelTone; d: string }[]
}

export function pixelIcon(name: PixelIconName): PixelDrawing {
  const rows = PIXEL_ICONS[name].trim().split('\n')
  const byTone = new Map<PixelTone, string>()
  rows.forEach((row, y) => {
    // Une suite de pixels de même teinte = un seul rectangle.
    for (const run of row.matchAll(/([kyldwg])\1*/g)) {
      const tone = run[1] as PixelTone
      const w = run[0].length
      byTone.set(tone, `${byTone.get(tone) ?? ''}M${run.index} ${y}h${w}v1h-${w}z`)
    }
  })
  return {
    width: Math.max(...rows.map((row) => row.length)),
    height: rows.length,
    paths: [...byTone].map(([tone, d]) => ({ tone, d }))
  }
}

// ── Mosaïques ────────────────────────────────────────────────────────────────

export type MosaicTone = 'yellow' | 'pale' | 'ink' | 'grey'

const MOSAICS: Record<MosaicTone, { base: string; tiles: string[]; line: string; density: number }> = {
  yellow: { base: '#F1DE02', tiles: ['#F9EA1A', '#FFF34D', '#FFF780', '#DCC900'], line: '#0C0C0D14', density: 0.34 },
  pale: { base: '#FFF780', tiles: ['#FFFBB3', '#FFF34D', '#F1DE02', '#FFFEE5'], line: '#0C0C0D10', density: 0.34 },
  ink: { base: '#161615', tiles: ['#1F1F1E', '#2B2B29', '#24240F', '#F1DE02'], line: '#FFFFFF12', density: 0.26 },
  // Suit le thème : seul ton posé derrière du texte de l'application.
  grey: { base: 'var(--ui-bg-muted)', tiles: ['var(--ui-bg-accented)', 'var(--ui-bg-elevated)'], line: 'var(--ui-border)', density: 0.4 }
}

export interface MosaicOptions {
  cols?: number
  rows?: number
  density?: number
}

export interface Mosaic {
  cols: number
  rows: number
  base: string
  line: string
  grid: string
  paths: { fill: string; d: string }[]
}

/**
 * Quadrillage dont quelques cases changent de teinte, plus souvent près des bords
 * qu'au centre (où se pose le contenu). Tirage à graine fixe : même dessin partout.
 */
export function mosaic(seed: number, tone: MosaicTone, options: MosaicOptions = {}): Mosaic {
  const { base, tiles, line, density: defaultDensity } = MOSAICS[tone]
  const { cols = 16, rows = 10, density = defaultDensity } = options
  let state = seed
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }

  const byFill = new Map<string, string>()
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const edge = Math.max(
        Math.abs(x - (cols - 1) / 2) / (cols / 2),
        Math.abs(y - (rows - 1) / 2) / (rows / 2)
      )
      if (random() >= density * (0.35 + edge * 1.1)) continue
      const fill = tiles[Math.floor(random() * tiles.length)] ?? base
      byFill.set(fill, `${byFill.get(fill) ?? ''}M${x} ${y}h1v1h-1z`)
    }
  }

  let grid = ''
  for (let x = 1; x < cols; x++) grid += `M${x} 0v${rows}`
  for (let y = 1; y < rows; y++) grid += `M0 ${y}h${cols}`

  return { cols, rows, base, line, grid, paths: [...byFill].map(([fill, d]) => ({ fill, d })) }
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

/** Pixels de la vague ; `shade` (0 à 3) les décale d'un ton, pour qu'on voie la trame. */
export const WAVE_PIXELS = WAVE.flatMap((row, y) =>
  [...row].flatMap((char, x) =>
    char === '#' ? [{ x, y, shade: [0, 0, 1, 0, 2, 0, 3][(x * 5 + y * 11 + x * y) % 7] ?? 0 }] : []
  )
)
