// Formulaires : `Form` valide un état réactif contre un schéma Zod, `FormField`
// pose libellé, aide et message d'erreur autour d'un contrôle. Ce sont des
// compositions maison au-dessus des primitives shadcn `Field*` : shadcn-vue
// délègue la validation à une bibliothèque (VeeValidate, TanStack Form…) dont
// l'app n'a pas besoin, ses schémas Zod suffisent.
export { default as Form } from "./Form.vue"
export { default as FormField } from "./FormField.vue"
export { useFormField } from "./context"
export type { FormSubmitEvent } from "./context"
