<template>
  <!-- Vitrine et authentification ; le pied de page n'accompagne que la vitrine. -->
  <AppShell :footer="['/', '/features'].includes(route.path)">
    <slot />
  </AppShell>
</template>

<script setup lang="ts">
const route = useRoute()
</script>
