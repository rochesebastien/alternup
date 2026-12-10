<script setup lang="ts" generic="S extends ZodType">
import type { output, ZodType } from "zod"
import type { FormSubmitEvent } from "./context"
import { provide, reactive, ref, watch } from "vue"
import { FORM_KEY } from "./context"

// Validation : à la soumission, puis en direct une fois qu'un champ a été
// quitté ou qu'une soumission a échoué (l'erreur disparaît dès qu'elle est
// corrigée, sans gronder l'utilisateur avant qu'il ait fini de saisir).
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
const touched = reactive(new Set<string>())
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

/** Recalcule les erreurs affichées : tous les champs, ou seulement ceux déjà visités. */
function refresh(all: boolean) {
  const { issues } = parse()
  errors.clear()
  for (const [name, message] of issues) {
    if (all || touched.has(name)) errors.set(name, message)
  }
}

function onSubmit() {
  submitted.value = true
  const result = parse()
  errors.clear()
  for (const [name, message] of result.issues) errors.set(name, message)
  if (result.success) emit("submit", { data: result.data })
}

// Un champ de saisie quitté est validé. Les listes (Select, Combobox) sont
// exclues : leur menu vit hors du formulaire, les « quitter » pour l'ouvrir
// afficherait une erreur avant tout choix.
function onFocusOut(event: FocusEvent) {
  const target = event.target
  if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement)) return
  const name = target.closest<HTMLElement>("[data-form-field]")?.dataset.formField
  if (!name) return
  touched.add(name)
  refresh(submitted.value)
}

watch(() => props.state, () => {
  if (submitted.value || touched.size) refresh(submitted.value)
}, { deep: true })

provide(FORM_KEY, { errorOf: name => errors.get(name) })

defineExpose({
  /** Valide tout le formulaire et renvoie les données, ou `null` s'il est invalide. */
  validate: () => {
    submitted.value = true
    refresh(true)
    const result = parse()
    return result.success ? result.data : null
  },
  /** Efface les erreurs affichées (après une réinitialisation de l'état). */
  clear: () => {
    errors.clear()
    touched.clear()
    submitted.value = false
  },
})
</script>

<template>
  <form data-slot="form" @submit.prevent="onSubmit" @focusout="onFocusOut">
    <slot />
  </form>
</template>
