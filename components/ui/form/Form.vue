<script setup lang="ts" generic="S extends ZodType">
import type { output, ZodType } from "zod"
import type { FormSubmitEvent } from "./context"
import { provide, reactive, ref, watch } from "vue"
import { FORM_KEY } from "./context"

// Validation : à la soumission, puis en direct une fois qu'une soumission a
// échoué (l'erreur disparaît dès qu'elle est corrigée). Jamais à la perte de
// focus : un message qui apparaît au `mousedown` décale la mise en page sous
// le pointeur, et le clic en cours (croix d'une modale, bouton d'envoi) tombe
// à côté de sa cible.
const props = defineProps<{
  /** Schéma Zod de l'état. Sans schéma, `@submit` part sans validation. */
  schema?: S
  /** État réactif du formulaire (l'objet lié aux `v-model` des champs). */
  state?: object
}>()

const emit = defineEmits<{
  submit: [event: FormSubmitEvent<output<S>>]
}>()

const errors = reactive(new Map<string, string>())
const submitted = ref(false)

function parse() {
  if (!props.schema) return { success: true as const, data: props.state as output<S>, issues: new Map<string, string>() }
  const result = props.schema.safeParse(props.state)
  const issues = new Map<string, string>()
  if (!result.success) {
    for (const issue of result.error.issues) {
      const name = issue.path.join(".")
      if (!issues.has(name)) issues.set(name, issue.message)
    }
  }
  return { success: result.success, data: result.data as output<S>, issues }
}

/** Recalcule les erreurs affichées et renvoie le résultat de la validation. */
function refresh() {
  const result = parse()
  errors.clear()
  for (const [name, message] of result.issues) errors.set(name, message)
  return result
}

function onSubmit() {
  submitted.value = true
  const result = refresh()
  if (result.success) emit("submit", { data: result.data })
}

watch(() => props.state, () => {
  if (submitted.value) refresh()
}, { deep: true })

provide(FORM_KEY, { errorOf: name => errors.get(name) })

defineExpose({
  /** Valide tout le formulaire et renvoie les données, ou `null` s'il est invalide. */
  validate: () => {
    submitted.value = true
    const result = refresh()
    return result.success ? result.data : null
  },
  /** Efface les erreurs affichées (après une réinitialisation de l'état). */
  clear: () => {
    errors.clear()
    submitted.value = false
  },
})
</script>

<template>
  <form data-slot="form" @submit.prevent="onSubmit">
    <slot />
  </form>
</template>
