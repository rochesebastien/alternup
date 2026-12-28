/**
 * Schéma « Sans / Avec Alternup » de l'accueil : des éléments reliés par des câbles
 * élastiques, qu'on attrape et qui reviennent à leur place. Géométrie et physique
 * seulement ; le rendu et la souris sont dans components/site/SiteCables.vue.
 */
import type { PixelIconName } from './pixels'

export type Point = readonly [number, number]

/** Extrémité d'un câble : un point fixe, ou un élément et le décalage de l'attache. */
export type CableEnd = { point: Point } | { node: number; dx: number; dy: number }

export interface Cable {
  a: CableEnd
  b: CableEnd
  /** Position des petits carrés le long du câble, de 0 (a) à 1 (b). */
  dots: number[]
  width: number
  tone: 'cut' | 'thread'
}

export interface CableNode {
  label: string
  kind: 'tool' | 'cross' | 'module'
  icon?: PixelIconName
  x: number
  y: number
  /** Taille imposée ; absente, l'élément prend celle de son texte. */
  width?: number
  height?: number
}

export interface CableScene {
  width: number
  height: number
  nodes: CableNode[]
  cables: Cable[]
}

/** Prolonge un câble au-delà du bord : sur un écran large, il doit encore le traverser. */
function beyond(from: Point, to: Point, factor: number): Point {
  return [from[0] + (to[0] - from[0]) * factor, from[1] + (to[1] - from[1]) * factor]
}

/** Mail, Excel et Teams, reliés à une croix : rien ne passe entre les trois. */
export function withoutScene(compact: boolean): CableScene {
  const [width, height] = compact ? [390, 390] : [1440, 400]
  const spots: Point[] = compact
    ? [[68, 120], [195, 276], [322, 120], [195, 120]]
    : [[430, 130], [720, 276], [1010, 130], [720, 130]]
  const cross = compact ? 48 : 72
  // Faisceaux gris : [x, y, élément], arrivée sur le bord de la scène.
  const strands: [number, number, number][] = compact
    ? [[0, 40, 0], [0, 190, 0], [60, 390, 1], [195, 390, 1], [330, 390, 1], [390, 40, 2], [390, 190, 2]]
    : [[0, 40, 0], [0, 146, 0], [0, 262, 0], [470, 400, 1], [720, 400, 1], [970, 400, 1], [1440, 40, 2], [1440, 146, 2], [1440, 262, 2]]
  const factor = compact ? 1.6 : 2.6
  const dotAt = compact ? 0.45 : 0.55

  const spot = (i: number): Point => spots[i] ?? [0, 0]
  const tools = ['Mail', 'Excel', 'Teams'].map((label, i): CableNode => ({
    label, kind: 'tool', x: spot(i)[0], y: spot(i)[1]
  }))

  return {
    width,
    height,
    nodes: [
      ...tools,
      { label: 'Aucun lien entre ces outils', kind: 'cross', x: spot(3)[0], y: spot(3)[1], width: cross, height: cross }
    ],
    cables: [
      ...strands.map(([x, y, node]): Cable => ({
        a: { point: beyond(spot(node), [x, y], factor) },
        b: { node, dx: 0, dy: 0 },
        dots: [1 - (1 - dotAt) / factor],
        width: 1,
        tone: 'thread'
      })),
      ...tools.map((_, node): Cable => ({
        a: { node, dx: 0, dy: 0 },
        b: { node: 3, dx: 0, dy: 0 },
        dots: [],
        width: compact ? 3 : 4,
        tone: 'cut'
      }))
    ]
  }
}

// Largeur du texte de chaque module à 20 px, mesurée une fois : la scène doit être
// juste dès le rendu serveur. Avec un pictogramme, le module est mis en avant.
const MODULES: Record<string, { text: number; icon?: PixelIconName }> = {
  Missions: { text: 82 },
  Visites: { text: 66, icon: 'location-pin' },
  Présences: { text: 100, icon: 'check-box' },
  Rapports: { text: 88, icon: 'notebook' },
  Calendrier: { text: 100, icon: 'calender' },
  Annonces: { text: 96 },
  Projets: { text: 68 },
  Messages: { text: 100, icon: 'message-dots' },
  Compétences: { text: 126, icon: 'trophy' },
  Bulletins: { text: 88, icon: 'graduation-cap' },
  Offres: { text: 58, icon: 'briefcase' },
  Cours: { text: 58 }
}

/** Les modules d'Alternup, enfilés par rangées sur des câbles qui traversent l'écran. */
export function withScene(compact: boolean): CableScene {
  const [width, height] = compact ? [390, 390] : [1440, 400]
  const layout = compact
    ? {
        gap: 26, scale: 0.8, padding: 28, icon: 32, top: 42, step: 56, height: 44,
        rows: [['Missions', 'Visites'], ['Présences', 'Rapports'], ['Calendrier', 'Annonces'], ['Projets', 'Messages'], ['Compétences', 'Cours'], ['Bulletins', 'Offres']],
        shift: [8, -6, 10, -10, 4, -4],
        left: [-10, 60, 190, 170, 300, 370],
        right: [60, 20, 130, 250, 240, 390]
      }
    : {
        gap: 60, scale: 1, padding: 44, icon: 38, top: 58, step: 76, height: 54,
        rows: [['Missions', 'Visites', 'Présences'], ['Rapports', 'Calendrier', 'Annonces'], ['Projets', 'Messages', 'Compétences'], ['Bulletins', 'Offres', 'Cours']],
        shift: [-46, 34, -20, 52],
        left: [-50, 60, 290, 390],
        right: [70, -40, 190, 440]
      }

  const nodes: (CableNode & { width: number })[] = []
  const cables: Cable[] = []
  const thread = (a: CableEnd, b: CableEnd, dots: number[]) =>
    cables.push({ a, b, dots, width: 1, tone: 'thread' })
  const outside = (node: number, dx: number, to: Point): CableEnd => {
    const n = nodes[node]
    return { point: n ? beyond([n.x + dx, n.y], to, 1.8) : to }
  }

  layout.rows.forEach((labels, row) => {
    const items = labels.map((label) => {
      const { text, icon } = MODULES[label] ?? { text: 80 }
      return { label, icon, width: Math.round(text * layout.scale + layout.padding + (icon ? layout.icon : 0)) }
    })
    const total = items.reduce((sum, item) => sum + item.width, 0) + layout.gap * (items.length - 1)
    let x = width / 2 + (layout.shift[row] ?? 0) - total / 2
    const first = nodes.length

    items.forEach((item, i) => {
      nodes.push({ ...item, kind: 'module', x: Math.round(x + item.width / 2), y: layout.top + row * layout.step, height: layout.height })
      x += item.width + layout.gap
      if (i === 0) return
      // Attaches légèrement de biais, une fois sur deux : la rangée paraît suspendue.
      const j = first + i
      const lean = (row + i) % 2 ? [-4, 5] : [5, -4]
      thread(
        { node: j - 1, dx: (nodes[j - 1]?.width ?? 0) / 2, dy: lean[0] ?? 0 },
        { node: j, dx: -item.width / 2, dy: lean[1] ?? 0 },
        [0, 1]
      )
    })

    const last = nodes.length - 1
    const left = -(nodes[first]?.width ?? 0) / 2
    const right = (nodes[last]?.width ?? 0) / 2
    thread(outside(first, left, [0, layout.left[row] ?? 0]), { node: first, dx: left, dy: 0 }, [1])
    thread(outside(last, right, [width, layout.right[row] ?? 0]), { node: last, dx: right, dy: 0 }, [1])
  })

  // Câbles qui passent derrière les modules du milieu, seulement là où il y a la place.
  if (!compact) {
    const behind: [number, number, number][] = [[1, 0, 20], [4, 0, 330], [7, 0, 210], [10, 0, 470], [1, 1440, -60], [4, 1440, 20], [7, 1440, 330], [10, 1440, 250]]
    for (const [node, x, y] of behind) thread(outside(node, 0, [x, y]), { node, dx: 0, dy: 0 }, [])
  }

  return { width, height, nodes, cables }
}

// ── Physique ─────────────────────────────────────────────────────────────────

const HOME_PULL = 130
const LINK_PULL = 45
const ROPE_PULL = 900
const DAMPING = 6
/** Mouvement réduit : assez freiné pour revenir en place sans une seule oscillation. */
const CALM_DAMPING = 60
const MAX_STEP = 0.032
const SUBSTEPS = 8

/** Écart d'un élément à sa place, et vitesse. */
interface Body { x: number; y: number; vx: number; vy: number; held: boolean }
/** Chaque câble porte une masse en son milieu : c'est elle qui vibre. */
interface Rope { cable: Cable; rest: number; x: number; y: number; vx: number; vy: number }

/** Ce qu'il faut dessiner à un instant donné. */
export interface CableFrame {
  offsets: Point[]
  ropes: { d: string; width: number; dots: Point[] }[]
}

export interface CableSim {
  frame: () => CableFrame
  /** Avance de `seconds` ; renvoie `false` une fois tout au repos. */
  step: (seconds: number) => boolean
  /** Vibration légère des câbles d'un élément, à son survol. */
  shiver: (node: number) => void
  hold: (node: number) => void
  /** Tire un élément tenu ; la résistance croît avec la distance et il reste dans `bounds`. */
  drag: (node: number, dx: number, dy: number, bounds: { halfWidth: number; halfHeight: number; viewWidth: number }) => void
  release: (node: number) => void
  /** Écarte tout du centre : les câbles ramènent ensuite les éléments en place. */
  scatter: () => void
}

const round = (n: number) => Math.round(n * 100) / 100
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))
const distance = (a: Point, b: Point) => Math.hypot(b[0] - a[0], b[1] - a[1])
const isOn = (end: CableEnd, node: number) => 'node' in end && end.node === node

/** Distance réelle parcourue pour une distance tirée : 1 pour 1, puis de plus en plus dur. */
export function rubberBand(pulled: number, max: number): number {
  const free = max / 2
  return pulled <= free ? pulled : free + free * (1 - Math.exp(-(pulled - free) / free))
}

export function createCableSim(scene: CableScene, calm = false): CableSim {
  const damping = calm ? CALM_DAMPING : DAMPING
  const bodies: Body[] = scene.nodes.map(() => ({ x: 0, y: 0, vx: 0, vy: 0, held: false }))

  const at = (end: CableEnd): Point => {
    if ('point' in end) return end.point
    const node = scene.nodes[end.node]
    const body = bodies[end.node]
    return node && body ? [node.x + body.x + end.dx, node.y + body.y + end.dy] : [0, 0]
  }

  const ropes: Rope[] = scene.cables.map((cable) => {
    const a = at(cable.a)
    const b = at(cable.b)
    return { cable, rest: distance(a, b), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, vx: 0, vy: 0 }
  })

  const neighbours = bodies.map((_, i) =>
    scene.cables.flatMap(({ a, b }) => {
      if (!('node' in a) || !('node' in b)) return []
      const other = a.node === i ? b.node : b.node === i ? a.node : -1
      return bodies[other] ?? []
    })
  )

  function advance(dt: number) {
    // Toutes les forces d'abord : sinon l'ordre des éléments changerait le mouvement.
    const forces = bodies.map((body, i) => {
      let fx = -HOME_PULL * body.x - damping * body.vx
      let fy = -HOME_PULL * body.y - damping * body.vy
      for (const other of neighbours[i] ?? []) {
        fx += LINK_PULL * (other.x - body.x)
        fy += LINK_PULL * (other.y - body.y)
      }
      return [fx, fy] as const
    })
    bodies.forEach((body, i) => {
      if (body.held) return
      const [fx, fy] = forces[i] ?? [0, 0]
      body.vx += fx * dt
      body.vy += fy * dt
      body.x += body.vx * dt
      body.y += body.vy * dt
    })
    for (const rope of ropes) {
      const a = at(rope.cable.a)
      const b = at(rope.cable.b)
      const pull = ROPE_PULL * clamp(distance(a, b) / rope.rest, 0.5, 3)
      rope.vx += (pull * ((a[0] + b[0]) / 2 - rope.x) - damping * 1.2 * rope.vx) * dt
      rope.vy += (pull * ((a[1] + b[1]) / 2 - rope.y) - damping * 1.2 * rope.vy) * dt
      rope.x += rope.vx * dt
      rope.y += rope.vy * dt
    }
  }

  return {
    frame: () => ({
      offsets: bodies.map((body): Point => [round(body.x), round(body.y)]),
      ropes: ropes.map(({ cable, rest, x, y }) => {
        const a = at(cable.a)
        const b = at(cable.b)
        // Point de contrôle de la courbe qui passe par la masse du milieu.
        const cx = 2 * x - (a[0] + b[0]) / 2
        const cy = 2 * y - (a[1] + b[1]) / 2
        return {
          d: `M${round(a[0])} ${round(a[1])}Q${round(cx)} ${round(cy)} ${round(b[0])} ${round(b[1])}`,
          // Un élastique s'affine quand on l'étire.
          width: round(cable.width * clamp(Math.sqrt(rest / Math.max(1, distance(a, b))), 0.5, 1.3)),
          dots: cable.dots.map((t): Point => {
            const u = 1 - t
            return [
              round(u * u * a[0] + 2 * u * t * cx + t * t * b[0]),
              round(u * u * a[1] + 2 * u * t * cy + t * t * b[1])
            ]
          })
        }
      })
    }),

    step(seconds) {
      const dt = clamp(seconds, 0, MAX_STEP) / SUBSTEPS
      for (let i = 0; i < SUBSTEPS; i++) advance(dt)
      return (
        bodies.some((b) => b.held || Math.abs(b.x) + Math.abs(b.y) > 0.05 || Math.abs(b.vx) + Math.abs(b.vy) > 0.5) ||
        ropes.some((r) => Math.abs(r.vx) + Math.abs(r.vy) > 0.5)
      )
    },

    shiver(node) {
      if (calm || bodies.some((b) => b.held)) return
      for (const rope of ropes) {
        if (!isOn(rope.cable.a, node) && !isOn(rope.cable.b, node)) continue
        rope.vx += 40
        rope.vy += 90
      }
    },

    hold(node) {
      const body = bodies[node]
      if (body) Object.assign(body, { held: true, vx: 0, vy: 0 })
    },

    drag(node, dx, dy, { halfWidth, halfHeight, viewWidth }) {
      const body = bodies[node]
      const home = scene.nodes[node]
      if (!body?.held || !home) return
      const pulled = Math.hypot(dx, dy)
      const k = pulled ? rubberBand(pulled, scene.width * 0.32) / pulled : 0
      // Sur un écran plus étroit que la scène, on s'arrête au bord de l'écran.
      const side = Math.min(scene.width, viewWidth) / 2 - halfWidth
      const centre = scene.width / 2
      body.x = clamp(home.x + dx * k, centre - side, centre + side) - home.x
      body.y = clamp(home.y + dy * k, halfHeight, scene.height - halfHeight) - home.y
    },

    release(node) {
      const body = bodies[node]
      if (body) body.held = false
    },

    scatter() {
      if (calm) return
      bodies.forEach((body, i) => {
        const home = scene.nodes[i]
        if (!home) return
        Object.assign(body, { x: (home.x - scene.width / 2) * 0.35, y: (home.y - scene.height / 2) * 0.35, vx: 0, vy: 0 })
      })
    }
  }
}
