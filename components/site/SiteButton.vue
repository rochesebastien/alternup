<template>
  <!-- Bouton du site public : 48 px, chevron en pixels à droite. -->
  <Button :to="to" :variant="variant" :type="type" :loading="loading" size="2xl">
    <slot />
    <span v-if="!loading" class="px-ic px-ic--next text-[12px]" aria-hidden="true" />
  </Button>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { ButtonVariants } from '~/components/ui/button'

defineProps<{
  to?: RouteLocationRaw
  variant?: ButtonVariants['variant']
  type?: 'button' | 'submit'
  loading?: boolean
}>()
</script>
