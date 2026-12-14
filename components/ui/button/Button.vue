<script setup lang="ts">
import type { PrimitiveProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import type { RouteLocationRaw } from "vue-router"
import type { ButtonVariants } from "."
import { Loader2Icon } from "@lucide/vue"
import { cn } from "cn"
import { Primitive } from "reka-ui"
import { computed } from "vue"
import { NuxtLink } from "#components"
import { buttonVariants } from "."

// Trois ajouts au bouton shadcn d'origine, parce que l'app en a besoin partout :
// - `to` : le bouton devient un <NuxtLink> (lien interne ou externe) ;
// - `loading` : désactive le bouton et remplace son icône par un spinner ;
// - `type="button"` par défaut : un <button> nu soumet le formulaire qui
//   l'entoure, ce qu'on ne veut jamais pour « Annuler » ou une icône d'action.
interface Props extends PrimitiveProps {
  variant?: ButtonVariants["variant"]
  size?: ButtonVariants["size"]
  class?: HTMLAttributes["class"]
  to?: RouteLocationRaw
  loading?: boolean
  disabled?: boolean
  type?: "button" | "submit" | "reset"
}

const props = withDefaults(defineProps<Props>(), {
  as: "button",
  type: "button",
})

const isLink = computed(() => props.to !== undefined)
const isOff = computed(() => props.disabled || props.loading)
</script>

<template>
  <Primitive
    data-slot="button"
    :data-variant="variant"
    :data-size="size"
    :data-loading="loading ? '' : undefined"
    :as="isLink ? NuxtLink : as"
    :as-child="asChild"
    :to="to"
    :type="!isLink && !asChild && as === 'button' ? type : undefined"
    :disabled="!isLink && isOff ? true : undefined"
    :aria-disabled="isLink && isOff ? true : undefined"
    :aria-busy="loading ? true : undefined"
    :class="cn(buttonVariants({ variant, size }), props.class)"
  >
    <Loader2Icon v-if="loading" data-spinner class="animate-spin" />
    <slot />
  </Primitive>
</template>
