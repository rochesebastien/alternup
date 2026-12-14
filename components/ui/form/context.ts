import type { ComputedRef, InjectionKey } from "vue"
import { computed, inject } from "vue"

/** Ce que `@submit` reçoit : les données validées (sortie du schéma Zod). */
export interface FormSubmitEvent<T = unknown> {
  data: T
}

export interface FormContext {
  /** Message d'erreur courant d'un champ (`name` = chemin Zod joint par des points). */
  errorOf: (name: string) => string | undefined
}

export interface FormFieldContext {
  id: string
  name: ComputedRef<string | undefined>
  invalid: ComputedRef<boolean>
  describedBy: ComputedRef<string | undefined>
}

export const FORM_KEY: InjectionKey<FormContext> = Symbol("form")
export const FORM_FIELD_KEY: InjectionKey<FormFieldContext> = Symbol("form-field")

/**
 * Attributs qu'un contrôle (Input, Textarea, SelectTrigger…) reprend du
 * `FormField` qui l'entoure : l'`id` visé par le libellé et l'état d'erreur.
 * Hors d'un `FormField`, tout est `undefined` et le contrôle reste nu.
 */
export function useFormField() {
  const field = inject(FORM_FIELD_KEY, null)
  return computed(() => ({
    "id": field?.id,
    "aria-invalid": field?.invalid.value ? true : undefined,
    "aria-describedby": field?.describedBy.value,
  }))
}
