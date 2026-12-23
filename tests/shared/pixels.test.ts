import { describe, expect, it } from 'vitest'
import { PIXEL_ICONS, WAVE_COLS, WAVE_PIXELS, WAVE_ROWS, mosaic, pixelIcon, type PixelIconName } from '~/shared/utils/pixels'

describe('pixelIcon', () => {
  it.each(Object.keys(PIXEL_ICONS) as PixelIconName[])('%s : lignes de même longueur, teintes connues', (name) => {
    const rows = PIXEL_ICONS[name].trim().split('\n')
    expect(new Set(rows.map((row) => row.length)).size).toBe(1)
    expect(rows.join('')).toMatch(/^[kyldwg.]+$/)
  })

  it('couvre exactement les pixels non vides', () => {
    const drawing = pixelIcon('cap')
    const area = drawing.paths.flatMap(({ d }) => [...d.matchAll(/h(\d+)v1/g)]).reduce((sum, m) => sum + Number(m[1]), 0)
    expect(area).toBe(PIXEL_ICONS.cap.replace(/[^kyldwg]/g, '').length)
  })
})

describe('mosaic', () => {
  it('donne le même dessin pour la même graine (rendu serveur = rendu client)', () => {
    expect(mosaic(3, 'yellow')).toEqual(mosaic(3, 'yellow'))
    expect(mosaic(3, 'yellow').paths).not.toEqual(mosaic(4, 'yellow').paths)
  })

  it('reste dans la grille', () => {
    const cells = mosaic(7, 'ink', { cols: 5, rows: 3, density: 1 }).paths.flatMap(({ d }) => [...d.matchAll(/M(\d+) (\d+)/g)])
    expect(cells.length).toBeGreaterThan(0)
    expect(cells.every(([, x, y]) => Number(x) < 5 && Number(y) < 3)).toBe(true)
  })
})

it('la vague tient dans sa grille', () => {
  expect(WAVE_PIXELS.every(({ x, y }) => x < WAVE_COLS && y < WAVE_ROWS)).toBe(true)
})
