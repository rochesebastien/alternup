<script setup lang="ts">
import type { HTMLAttributes } from "vue"
import { cn } from "cn"
import { computed, inject, provide, useId } from "vue"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { FORM_FIELD_KEY, FORM_KEY } from "./context"

// Un champ de formulaire : libellé, contrôle (slot), aide, message d'erreur.
// Le contrôle placé dans le slot reçoit tout seul l'`id` visé par le libellé et
// `aria-invalid` (voir `useFormField`) : rien à câbler à la main.
const props = defineProps<{
  label?: string
  /** Clé du champ dans le schéma Zod du `Form` parent (chemin joint par des points). */
  name?: string
  /** Affiche l'astérisque. Ne rend pas le contrôle `required` : c'est le schéma qui valide. */
  required?: boolean
  /** Texte d'aide sous le contrôle (masqué quand une erreur est affichée). */
  help?: string
  /** Texte d'explication entre le libellé et le contrôle. */
  description?: string
  /** Erreur imposée de l'extérieur (réponse d'API…). Prioritaire sur celle du schéma. */
  error?: string | boolean
  class?: HTMLAttributes["class"]
}>()

const id = useId()
const form = inject(FORM_KEY, null)

const message = computed(() => {
  if (typeof props.error === "string" && props.error) return props.error
  return props.name ? form?.errorOf(props.name) : undefined
})
const invalid = computed(() => Boolean(message.value) || props.error === true)
const describedBy = computed(() => {
  if (message.value) return `${id}-error`
  if (props.help) return `${id}-help`
  return undefined
})

provide(FORM_FIELD_KEY, {
  id,
  name: computed(() => props.name),
  invalid,
  describedBy,
})
</script>

<template>
  <Field
    :data-form-field="name"
    :data-invalid="invalid ? true : undefined"
    :class="cn('gap-2', props.class)"
  >
    <FieldLabel v-if="label || $slots.label" :for="id">
      <slot name="label">
        {{ label }}
      </slot>
      <span v-if="required" class="text-destructive" aria-hidden="true">*</span>
    </FieldLabel>
    <FieldDescription v-if="description || $slots.description">
      <slot name="description">
        {{ description }}
      </slot>
    </FieldDescription>
    <slot :id="id" :invalid="invalid" />
    <FieldError v-if="message" :id="`${id}-error`">
      {{ message }}
    </FieldError>
    <FieldDescription v-else-if="help || $slots.help" :id="`${id}-help`">
      <slot name="help">
        {{ help }}
      </slot>
    </FieldDescription>
  </Field>
</template>
