/**
 * Section en cours de lecture parmi `ids` (sommaire du site public). Une section est
 * « en cours » quand elle traverse une bande située au tiers haut de l'écran.
 */
export function useActiveSection(ids: MaybeRefOrGetter<string[]>) {
  const active = ref(toValue(ids)[0])
  const targets = shallowRef<HTMLElement[]>([])

  const locate = () => {
    targets.value = toValue(ids).flatMap((id) => document.getElementById(id) ?? [])
  }
  onMounted(locate)
  // Le filtre des fonctionnalités retire et remet des sections.
  watch(() => toValue(ids), (list) => {
    if (!active.value || !list.includes(active.value)) active.value = list[0]
    locate()
  }, { flush: 'post' })

  useIntersectionObserver(
    targets,
    (entries) => {
      const entered = entries.find((entry) => entry.isIntersecting)
      if (entered) active.value = entered.target.id
    },
    { rootMargin: '-30% 0px -65% 0px' }
  )

  return active
}
