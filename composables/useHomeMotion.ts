import type { ShallowRef } from 'vue'

/** Accélération des objets qui tombent, en px/s² : un objet parti de plus haut met plus de temps. */
const GRAVITY = 3200
const fallTime = (height: number) => Math.sqrt((2 * height) / GRAVITY)

/**
 * Animations de l'accueil (GSAP). Le gabarit désigne les éléments par attribut :
 * - `data-intro`   : apparaît au chargement, en cascade ;
 * - `data-trace`   : trait qui se dessine, `data-node` : nœud qui se pose ensuite ;
 * - `data-stairs`  : escalier dont les cases montent, `data-drop` : objet qui tombe dessus ;
 * - `data-reveal`  : apparaît au défilement (`data-reveal="wipe"` : dévoilé par paliers).
 *
 * La racine porte la classe `motion-wait` (main.css), qui masque ces éléments dès le
 * rendu serveur : sans elle, ils s'afficheraient puis disparaîtraient à l'hydratation.
 */
export function useHomeMotion(root: Readonly<ShallowRef<HTMLElement | null>>) {
  const nuxtApp = useNuxtApp()
  const { $gsap: gsap, $ScrollTrigger: ScrollTrigger } = nuxtApp
  let media: gsap.MatchMedia | undefined
  let unmounted = false

  onMounted(() => {
    const el = root.value
    if (!el) return

    // Le délai de secours de `motion-wait` est passé (réseau lent) : la page est déjà
    // affichée, la masquer de nouveau serait pire que ne rien animer.
    const first = el.querySelector('[data-intro]')
    const late = !first || getComputedStyle(first).opacity !== '0'
    el.classList.remove('motion-wait')
    if (late) return

    // En navigation interne, l'ancienne position de défilement est encore active ici.
    const settled = nuxtApp.isHydrating
      ? Promise.resolve()
      : new Promise<void>((resolve) => {
          nuxtApp.hooks.hookOnce('page:loading:end', () => {
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
          })
        })

    media = gsap.matchMedia(el)
    media.add('(prefers-reduced-motion: no-preference)', (context) => {
      playIntro(el)
      const enter = hideReveals(el)
      settled.then(() => {
        if (!unmounted) context.add(enter)
      })
    })
  })

  onBeforeUnmount(() => {
    unmounted = true
    media?.revert()
  })

  /** Éléments affichés : l'escalier existe en deux formats, un seul est visible. */
  function shown<T extends Element>(el: HTMLElement, selector: string) {
    return [...el.querySelectorAll<T>(selector)].filter((node) => node.getClientRects().length > 0)
  }

  function playIntro(el: HTMLElement) {
    const tl = gsap.timeline()

    tl.from(shown(el, '[data-intro]'), { opacity: 0, y: 28, stagger: 0.09, clearProps: 'opacity,transform' }, 0)
    tl.from(shown(el, '[data-intro] .px-mark'), {
      clipPath: 'inset(0 100% 0 0)', duration: 0.45, ease: 'steps(8)', clearProps: 'clipPath'
    }, 0.45)

    for (const trace of shown<SVGGeometryElement>(el, '[data-trace]')) {
      const length = trace.getTotalLength()
      tl.fromTo(trace,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' }, 0)
    }
    // Traits et nœuds n'existent que sur grand écran.
    const nodes = shown(el, '[data-node]')
    if (nodes.length) {
      tl.from(nodes, { scale: 0, duration: 0.2, ease: 'steps(3)', stagger: 0.12, clearProps: 'transform' }, 0.9)
    }

    for (const stairs of shown<SVGSVGElement>(el, '[data-stairs]')) {
      // Les cases partent de sous le cadre du SVG, qui les coupe.
      tl.from(stairs.children, {
        attr: { y: stairs.viewBox.baseVal.height }, duration: 0.5, stagger: 0.04
      }, 0.15)
    }

    const drops = shown<HTMLElement>(el, '[data-drop]')
    const turns = gsap.utils.shuffle(drops.map((_, i) => i))
    drops.forEach((drop, i) => {
      tl.add(fall(drop), 0.7 + turns[i]! * 0.19 + gsap.utils.random(0, 0.17))
    })
  }

  /** Chute, écrasement, deux rebonds : tout est tiré au sort, objet par objet. */
  function fall(drop: HTMLElement) {
    const { random } = gsap.utils
    const sky = drop.closest('section')?.getBoundingClientRect().top ?? 0
    const height = drop.getBoundingClientRect().bottom - sky + random(20, 260)
    const hop = height * random(0.07, 0.16)
    const skip = hop * random(0.12, 0.3)
    const side = random([-1, 1])

    const up = (y: number, rotation: number) => ({ y: -y, rotation, scaleX: 1, scaleY: 1, duration: fallTime(y), ease: 'power2.out' })
    const down = (y: number, rotation: number) => ({ y: 0, rotation, duration: fallTime(y), ease: 'power2.in' })
    const squash = (amount: number) => ({ scaleX: 1 + amount * 0.7, scaleY: 1 - amount, duration: 0.05, ease: 'none' })

    return gsap.timeline({ defaults: { transformOrigin: '50% 100%' } })
      .fromTo(drop, { y: -height, rotation: side * random(25, 70) }, down(height, side * random(3, 9)))
      .to(drop, squash(0.24))
      .to(drop, up(hop, -side * random(6, 16)))
      .to(drop, down(hop, -side * random(2, 5)))
      .to(drop, squash(0.12))
      .to(drop, up(skip, side * random(0, 4)))
      .to(drop, down(skip, 0))
      .set(drop, { clearProps: 'transform,transformOrigin' })
  }

  /** Masque les blocs à dévoiler et rend la fonction qui les branche sur le défilement. */
  function hideReveals(el: HTMLElement) {
    const isWipe = (node: Element) => node.getAttribute('data-reveal') === 'wipe'
    const all = [...el.querySelectorAll('[data-reveal]')]
    const wipes = all.filter(isWipe)
    const rises = all.filter((node) => !isWipe(node))

    // `opacity` et pas `visibility` : liens et boutons restent atteignables au clavier.
    gsap.set(rises, { opacity: 0, y: 28 })
    gsap.set(wipes, { clipPath: 'inset(0 0 100% 0)' })

    return () => {
      ScrollTrigger.batch(rises, {
        // Dès le bord de l'écran : un bloc visible ne reste jamais vide.
        start: 'top bottom-=20',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, stagger: 0.07, clearProps: 'opacity,transform' })
      })
      ScrollTrigger.batch(wipes, {
        start: 'top 75%',
        once: true,
        onEnter: (batch) => gsap.to(batch, {
          clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'steps(10)', clearProps: 'clipPath'
        })
      })
    }
  }
}
