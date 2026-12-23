/**
 * Liste longue : les `first` premières rangées, le reste au clic (<ShowMore>). Une ou
 * deux rangées de plus ne valent pas un bouton : elles sont montrées d'emblée.
 */
export function useShowMore<T>(source: () => T[], first = 10) {
  const all = ref(false)
  const shown = computed(() => {
    const items = source()
    return all.value || items.length <= first + 2 ? items : items.slice(0, first)
  })
  const rest = computed(() => source().length - shown.value.length)
  return { shown, rest, showAll: () => { all.value = true } }
}
