import { describe, expect, it } from 'vitest'
import { ICON_HULLS, WAVE_COLS, WAVE_PIXELS, WAVE_ROWS, mosaic } from '~/shared/utils/pixels'

it.each(Object.entries(ICON_HULLS))('%s : contour convexe, dans la grille de 24', (_, hull) => {
  hull.forEach(([x, y], i) => {
    const [bx, by] = hull[(i + 1) % hull.length]!
    const [cx, cy] = hull[(i + 2) % hull.length]!
    expect((bx - x) * (cy - by) - (by - y) * (cx - bx)).toBeGreaterThanOrEqual(0)
    expect(Math.min(x, y)).toBeGreaterThanOrEqual(0)
    expect(Math.max(x, y)).toBeLessThanOrEqual(24)
  })
})

describe('mosaic', () => {
  it('donne le même dessin pour la même graine (rendu serveur = rendu client)', () => {
    expect(mosaic(3, 'yellow')).toEqual(mosaic(3, 'yellow'))
    expect(mosaic(3, 'yellow').paths).not.toEqual(mosaic(4, 'yellow').paths)
  })

  it('couvre chaque case une seule fois', () => {
    const cells = mosaic(7, 'ink', { cols: 9, rows: 5 }).paths.flatMap(({ d }) =>
      [...d.matchAll(/M(\d+) (\d+)h(\d+)/g)].flatMap(([, x, y, w]) =>
        Array.from({ length: Number(w) }, (_, k) => `${Number(x) + k},${y}`)
      )
    )
    expect(cells).toHaveLength(45)
    expect(new Set(cells).size).toBe(45)
  })
})

it('la vague tient dans sa grille', () => {
  expect(WAVE_PIXELS.every(({ x, y }) => x < WAVE_COLS && y < WAVE_ROWS)).toBe(true)
})
