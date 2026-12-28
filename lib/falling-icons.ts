import type { Body, Constraint, Engine } from 'matter-js'
import { ICON_HULLS, type FallingIconName } from '~/shared/utils/pixels'

/** Pas fixe : même chute à 60 et à 120 Hz, et pas de marche traversée à pleine vitesse. */
const STEP = 1000 / 120
/** Vitesse maximale, en px par 1/60 s : un objet lancé fort ne traverse pas une paroi. */
const MAX_SPEED = 45
/** Épaisseur des parois invisibles. */
const WALL = 400

interface Item {
  el: HTMLElement
  body: Body
  /** Place de l'objet posé sur sa marche : celle du rendu serveur, origine des déplacements. */
  home: { x: number; y: number }
  /** Moment du départ, en ms ; `null` une fois lancé. */
  startsAt: number | null
}

const random = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * Donne un poids aux pictogrammes `[data-drop]` d'un bloc : ils tombent du haut du bloc,
 * rebondissent sur les escaliers `[data-stairs]`, basculent, s'entassent, et se laissent
 * attraper et lancer. `fall: false` les laisse à leur place, prêts à être attrapés.
 *
 * Le moteur (matter-js) n'est chargé qu'ici, et la boucle s'arrête quand tout est immobile.
 * Rend la fonction de nettoyage, qui remet les pictogrammes à leur place.
 */
export function dropIcons(section: HTMLElement, { fall = true, delay = 0 } = {}): () => void {
  const icons = [...section.querySelectorAll<HTMLElement>('[data-drop]')]
  let cleanup = () => {}
  let cancelled = false

  // Masqués le temps de charger le moteur : ils ne doivent pas apparaître déjà posés.
  if (fall) for (const el of icons) el.style.visibility = 'hidden'
  const show = () => {
    for (const el of icons) el.style.visibility = ''
  }

  import('matter-js')
    .then((module) => {
      if (!cancelled) cleanup = start(module.default, section, icons, fall, delay)
    })
    .catch(show)

  return () => {
    cancelled = true
    cleanup()
    show()
  }
}

function start(
  Matter: typeof import('matter-js'),
  section: HTMLElement,
  icons: HTMLElement[],
  fall: boolean,
  delay: number
) {
  const { Bodies, Body, Composite, Constraint, Engine, Sleeping, Vertices } = Matter
  const engine: Engine = Engine.create({ enableSleeping: true, gravity: { x: 0, y: 1, scale: 0.0021 } })
  const { world } = engine
  const items = new Map<HTMLElement, Item>()
  const listeners = new AbortController()
  let statics: Body[] = []
  let clock = 0

  /** Pose le décor et les objets visibles ; rejoué quand le bloc change de taille. */
  function layout(first: boolean) {
    const frame = section.getBoundingClientRect()
    const { clientWidth: width, clientHeight: height } = section

    Composite.remove(world, statics)
    const wall = (x: number, y: number, w: number, h: number) =>
      Bodies.rectangle(x + w / 2, y + h / 2, w, h, { isStatic: true, friction: 0.6 })
    statics = [
      wall(-WALL, -8000, WALL, 8000 + height + WALL),
      wall(width, -8000, WALL, 8000 + height + WALL),
      wall(-WALL, height, width + 2 * WALL, WALL)
    ]
    for (const stairs of section.querySelectorAll<SVGSVGElement>('[data-stairs]')) {
      const box = stairs.getBoundingClientRect()
      if (!box.width) continue
      const steps = stairs.dataset.stairs!.split(' ').map(Number)
      const unit = box.width / steps.length
      // Les marches de même hauteur ne font qu'un bloc : pas d'arête où buter.
      for (let i = 0; i < steps.length;) {
        let end = i + 1
        while (steps[end] === steps[i]) end++
        const h = steps[i]! * unit
        statics.push(wall(box.left - frame.left + i * unit, box.bottom - frame.top - h, (end - i) * unit, h + WALL))
        i = end
      }
    }
    Composite.add(world, statics)

    const turns = icons.map((_, i) => i).sort(() => Math.random() - 0.5)
    icons.forEach((el, i) => {
      // L'enveloppe du pictogramme ne bouge pas : elle donne sa place d'origine.
      const box = el.parentElement!.getBoundingClientRect()
      const known = items.get(el)
      if (!box.width) {
        if (known) {
          Composite.remove(world, known.body)
          items.delete(el)
          reset(el)
        }
        return
      }

      const vertices = ICON_HULLS[el.dataset.drop as FallingIconName].map(([x, y]) => ({ x: (x * box.width) / 24, y: (y * box.width) / 24 }))
      const centre = Vertices.centre(vertices as Matter.Vector[])
      const home = { x: box.left - frame.left + centre.x, y: box.top - frame.top + centre.y }

      if (known) {
        // Chaque objet suit le bord auquel son escalier est accroché.
        const x = known.body.position.x + home.x - known.home.x
        Body.setPosition(known.body, {
          x: Math.min(Math.max(x, box.width / 2), width - box.width / 2),
          y: known.body.position.y + home.y - known.home.y
        })
        known.home = home
        return
      }

      const body = Bodies.fromVertices(home.x, home.y, [vertices as Matter.Vector[]], {
        restitution: random(0.25, 0.45), friction: 0.5, frictionAir: 0.006, sleepThreshold: 50
      })
      const falls = first && fall
      if (falls) {
        const x = home.x + random(-0.5, 0.5) * box.width
        Body.setPosition(body, { x: Math.min(Math.max(x, box.width), width - box.width), y: -box.width * random(1, 3) })
        Body.setAngle(body, random(-Math.PI, Math.PI))
        Body.setVelocity(body, { x: random(-2, 2), y: 0 })
        Body.setAngularVelocity(body, random(-0.12, 0.12))
      } else {
        Composite.add(world, body)
      }
      Object.assign(el.style, {
        transformOrigin: `${centre.x}px ${centre.y}px`, cursor: 'grab', touchAction: 'none', visibility: ''
      })
      items.set(el, { el, body, home, startsAt: falls ? delay + turns[i]! * 170 + random(0, 160) : null })
    })
    for (const { body } of items.values()) Sleeping.set(body, false)
    render()
    wake()
  }

  function render() {
    for (const { el, body, home } of items.values()) {
      el.style.transform = `translate(${body.position.x - home.x}px, ${body.position.y - home.y}px) rotate(${body.angle}rad)`
    }
  }

  // ── Boucle ──
  let raf = 0
  let last = 0
  let late = 0
  function wake() {
    if (raf) return
    last = performance.now()
    raf = requestAnimationFrame(tick)
  }
  function tick(now: number) {
    late += Math.min(Math.max(now - last, 0), 50)
    last = now
    for (; late >= STEP; late -= STEP) {
      clock += STEP
      for (const item of items.values()) {
        if (item.startsAt !== null && item.startsAt <= clock) {
          item.startsAt = null
          Composite.add(world, item.body)
        }
        if (item.body.speed > MAX_SPEED) Body.setSpeed(item.body, MAX_SPEED)
      }
      Engine.update(engine, STEP)
    }
    render()
    const moving = held || [...items.values()].some(({ body, startsAt }) => startsAt !== null || !body.isSleeping)
    raf = moving ? requestAnimationFrame(tick) : 0
  }

  // ── Souris et doigt : l'objet pend au bout d'un ressort ──
  let held: { pointer: number; item: Item; link: Constraint } | null = null

  function pointAt(event: PointerEvent) {
    const frame = section.getBoundingClientRect()
    return {
      x: Math.min(Math.max(event.clientX - frame.left, 0), section.clientWidth),
      y: Math.min(Math.max(event.clientY - frame.top, 0), section.clientHeight)
    }
  }
  function grab(event: PointerEvent) {
    const item = items.get(event.currentTarget as HTMLElement)
    if (!item || item.startsAt !== null || held || event.button !== 0) return
    event.preventDefault()
    item.el.setPointerCapture(event.pointerId)
    item.el.style.cursor = 'grabbing'
    // Un objet endormi ne sent pas partir celui qui le portait.
    for (const { body } of items.values()) Sleeping.set(body, false)
    const pointA = pointAt(event)
    const { position } = item.body
    const link = Constraint.create({
      pointA, bodyB: item.body, pointB: { x: pointA.x - position.x, y: pointA.y - position.y },
      length: 0, stiffness: 0.12, damping: 0.12
    })
    item.body.frictionAir = 0.05
    Composite.add(world, link)
    held = { pointer: event.pointerId, item, link }
    wake()
  }
  function move(event: PointerEvent) {
    if (held?.pointer === event.pointerId) held.link.pointA = pointAt(event)
  }
  function release(event: PointerEvent) {
    if (held?.pointer !== event.pointerId) return
    held.item.body.frictionAir = 0.006
    held.item.el.style.cursor = 'grab'
    Composite.remove(world, held.link)
    held = null
  }
  for (const el of icons) {
    const { signal } = listeners
    el.addEventListener('pointerdown', grab, { signal })
    el.addEventListener('pointermove', move, { signal })
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) {
      el.addEventListener(type, release, { signal })
    }
  }

  function reset(el: HTMLElement) {
    Object.assign(el.style, { transform: '', transformOrigin: '', cursor: '', touchAction: '', visibility: '' })
  }

  layout(true)
  let size = `${section.clientWidth}x${section.clientHeight}`
  const observer = new ResizeObserver(() => {
    const next = `${section.clientWidth}x${section.clientHeight}`
    if (next !== size) layout(false)
    size = next
  })
  observer.observe(section)

  return () => {
    cancelAnimationFrame(raf)
    observer.disconnect()
    listeners.abort()
    Composite.clear(world, false)
    Engine.clear(engine)
    icons.forEach(reset)
  }
}
