import type { ShallowRef } from 'vue'
import { dropIcons } from '~/lib/falling-icons'

/**
 * Animations du site public (GSAP). Le gabarit désigne les éléments par attribut :
 * - `data-intro`   : apparaît au chargement, en cascade ;
 * - `data-trace`   : trait qui se dessine, `data-node` : nœud qui se pose ensuite ;
 * - `data-stairs`  : escalier dont les cases montent, `data-drop` : pictogramme qui tombe
 *   dessus et qu'on peut attraper (lib/falling-icons.ts) ;
 * - `data-reveal`  : apparaît au défilement (`data-reveal="wipe"` : dévoilé par paliers).
 *
 * La racine porte la classe `motion-wait` (main.css), qui masque ces éléments dès le
 * rendu serveur : sans elle, ils s'afficheraient puis disparaîtraient à l'hydratation.
 */
export function useSiteMotion(root: Readonly<ShallowRef<HTMLElement | null>>) {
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
      // Un bloc par escalier ou groupe d'escaliers : ses bords arrêtent les pictogrammes.
      const sections = new Set([...el.querySelectorAll('[data-drop]')].map((icon) => icon.closest('section')))
      const stops = [...sections].map((section) => (section ? dropIcons(section, { fall: !late, delay: 700 }) : () => {}))
      const stop = () => stops.forEach((fn) => fn())
      if (late) return stop

      playIntro(el)
      const enter = hideReveals(el)
      settled.then(() => {
        if (!unmounted) context.add(enter)
      })
      return stop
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

    // Chaque famille peut manquer, selon la page et la largeur de l'écran.
    const from = (selector: string, vars: gsap.TweenVars, at: number) => {
      const targets = shown(el, selector)
      if (targets.length) tl.from(targets, vars, at)
    }

    from('[data-intro]', { opacity: 0, y: 28, stagger: 0.09, clearProps: 'opacity,transform' }, 0)
    from('[data-intro] .px-mark', {
      clipPath: 'inset(0 100% 0 0)', duration: 0.45, ease: 'steps(8)', clearProps: 'clipPath'
    }, 0.45)

    for (const trace of shown<SVGGeometryElement>(el, '[data-trace]')) {
      const length = trace.getTotalLength()
      tl.fromTo(trace,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', clearProps: 'strokeDasharray,strokeDashoffset' }, 0)
    }
    from('[data-node]', { scale: 0, duration: 0.2, ease: 'steps(3)', stagger: 0.12, clearProps: 'transform' }, 0.9)

    for (const stairs of shown<SVGSVGElement>(el, '[data-stairs]')) {
      // Les cases partent de sous le cadre du SVG, qui les coupe.
      tl.from(stairs.children, {
        attr: { y: stairs.viewBox.baseVal.height }, duration: 0.5, stagger: 0.04
      }, 0.15)
    }
  }

  /** Masque les blocs à dévoiler et rend la fonction qui les branche sur le défilement. */
  function hideReveals(el: HTMLElement) {
    const isWipe = (node: Element) => node.getAttribute('data-reveal') === 'wipe'
    const all = [...el.querySelectorAll('[data-reveal]')]
    const wipes = all.filter(isWipe)
    const rises = all.filter((node) => !isWipe(node))

    // `opacity` et pas `visibility` : liens et boutons restent atteignables au clavier.
    if (rises.length) gsap.set(rises, { opacity: 0, y: 28 })
    if (wipes.length) gsap.set(wipes, { clipPath: 'inset(0 0 100% 0)' })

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
