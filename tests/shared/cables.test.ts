import { describe, expect, it } from 'vitest'
import { createCableSim, rubberBand, withScene, withoutScene } from '~/shared/utils/cables'

const scenes = [
  ['sans, large', withoutScene(false)],
  ['sans, étroite', withoutScene(true)],
  ['avec, large', withScene(false)],
  ['avec, étroite', withScene(true)]
] as const

/** Laisse la scène se calmer ; renvoie le temps simulé, en secondes. */
function settle(sim: ReturnType<typeof createCableSim>, max = 20): number {
  let t = 0
  while (sim.step(1 / 60) && t < max) t += 1 / 60
  return t
}

describe('scènes', () => {
  it.each(scenes)('%s : les éléments tiennent dans la scène et ne se chevauchent pas', (_, scene) => {
    const boxes = scene.nodes.map((n) => ({ x: n.x, y: n.y, w: (n.width ?? 90) / 2, h: (n.height ?? 50) / 2 }))
    for (const b of boxes) {
      expect(b.x - b.w).toBeGreaterThanOrEqual(0)
      expect(b.x + b.w).toBeLessThanOrEqual(scene.width)
      expect(b.y - b.h).toBeGreaterThanOrEqual(0)
      expect(b.y + b.h).toBeLessThanOrEqual(scene.height)
    }
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
      expect(Math.abs(a.x - b.x) >= a.w + b.w || Math.abs(a.y - b.y) >= a.h + b.h).toBe(true)
    }))
  })

  it.each(scenes)('%s : au repos, rien ne bouge', (_, scene) => {
    const sim = createCableSim(scene)
    const before = sim.frame()
    expect(sim.step(1 / 60)).toBe(false)
    expect(sim.frame()).toEqual(before)
  })
})

describe('createCableSim', () => {
  const bounds = { halfWidth: 60, halfHeight: 25, viewWidth: 1440 }

  it('entraîne les voisins puis ramène tout en place une fois lâché', () => {
    const sim = createCableSim(withScene(false))
    sim.hold(1)
    sim.drag(1, 120, 60, bounds)
    for (let i = 0; i < 60; i++) sim.step(1 / 60)
    const pulled = sim.frame().offsets
    expect(pulled[1]).toEqual([120, 60])
    expect(pulled[0]?.[0]).toBeGreaterThan(5)

    sim.release(1)
    expect(settle(sim)).toBeLessThan(5)
    expect(sim.frame().offsets.every(([x, y]) => Math.abs(x) + Math.abs(y) < 0.2)).toBe(true)
  })

  it("garde l'élément dans la partie visible, même tiré très loin", () => {
    const scene = withScene(false)
    const sim = createCableSim(scene)
    sim.hold(4)
    sim.drag(4, 5000, -5000, { ...bounds, viewWidth: 800 })
    const home = scene.nodes[4]
    const [x, y] = sim.frame().offsets[4] ?? [0, 0]
    expect((home?.x ?? 0) + x).toBeLessThanOrEqual(720 + 400 - 60)
    expect((home?.y ?? 0) + y).toBeGreaterThanOrEqual(25)
  })

  it('ignore un déplacement sans prise', () => {
    const sim = createCableSim(withScene(false))
    sim.drag(0, 50, 50, bounds)
    expect(sim.frame().offsets[0]).toEqual([0, 0])
  })

  it('revient sans osciller quand les animations sont réduites', () => {
    const sim = createCableSim(withoutScene(false), true)
    sim.hold(0)
    sim.drag(0, 100, 0, bounds)
    sim.release(0)
    let min = 0
    for (let t = 0; t < 5; t += 1 / 60) {
      sim.step(1 / 60)
      min = Math.min(min, sim.frame().offsets[0]?.[0] ?? 0)
    }
    expect(min).toBeGreaterThan(-1)
    expect(Math.abs(sim.frame().offsets[0]?.[0] ?? 99)).toBeLessThan(1)
  })
})

it('rubberBand : suit la main au début, puis résiste sans jamais dépasser le maximum', () => {
  expect(rubberBand(100, 400)).toBe(100)
  expect(rubberBand(400, 400)).toBeLessThan(400)
  expect(rubberBand(10000, 400)).toBeLessThanOrEqual(400)
})
