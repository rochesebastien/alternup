<template>
  <!-- Grille de pixels posée derrière le texte d'un lien de la nav (`.nav-cell`). -->
  <span class="px-fill" aria-hidden="true">
    <i
      v-for="(cell, i) in NAV_CELLS"
      :key="i"
      :style="{ '--d': cell.d, '--fd': cell.fd, '--lv': cell.lv }"
    />
  </span>
</template>

<script setup lang="ts">
import { NAV_CELLS } from '~/shared/utils/nav-cells'
</script>
