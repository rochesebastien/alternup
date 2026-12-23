<template>
  <!-- Les deux variantes sont rendues côté serveur et permutées en CSS selon la
       classe `dark` : le logo est visible dès le premier rendu. La hauteur se règle
       par une classe (`h-6`…). -->
  <img
    v-for="theme in (['light', 'dark'] as const)"
    :key="theme"
    :src="`/images/logo_nav_${theme}.png`"
    alt="Alternup"
    width="110"
    height="24"
    class="w-auto"
    :class="[theme === 'light' ? 'dark:hidden' : 'hidden dark:block', $attrs.class]"
  >
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false })
</script>
