<template>
  <!-- Lien de la barre publique : une cellule, arc de pixels au survol, aplat gris
       sur la page courante. -->
  <NuxtLink :to="to" class="nav-cell" :class="{ on: active }" :aria-current="active ? 'page' : undefined">
    <NavPixelFill v-if="!active" />
    <slot />
  </NuxtLink>
</template>

<script setup lang="ts">
defineProps<{ to: string; active?: boolean }>()
</script>
