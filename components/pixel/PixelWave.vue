<template>
  <!-- Le « nu » du logo en pixels noirs (clairs en thème sombre) ; case = `--u`. -->
  <svg
    aria-hidden="true"
    class="pxw"
    :viewBox="`0 0 ${WAVE_COLS} ${WAVE_ROWS}`"
    :style="{ width: `calc(var(--u) * ${WAVE_COLS})`, height: `calc(var(--u) * ${WAVE_ROWS})` }"
  >
    <rect
      v-for="pixel in WAVE_PIXELS"
      :key="`${pixel.x}-${pixel.y}`"
      :class="`pxw-${pixel.shade}`"
      :x="pixel.x"
      :y="pixel.y"
      width=".976"
      height=".976"
    />
  </svg>
</template>

<script setup lang="ts">
import { WAVE_COLS, WAVE_PIXELS, WAVE_ROWS } from '~/shared/utils/pixels'
</script>
