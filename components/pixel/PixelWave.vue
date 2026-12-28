<template>
  <!-- Le « nu » du logo en pixels noirs (blancs en thème sombre) ; case = `--u`. Les pixels
       proches de la souris passent au jaune, puis reviennent lentement : elle laisse une traînée. -->
  <svg
    ref="wave"
    aria-hidden="true"
    class="wave"
    :viewBox="`0 0 ${WAVE_COLS} ${WAVE_ROWS}`"
    :style="{ width: `calc(var(--u) * ${WAVE_COLS})`, height: `calc(var(--u) * ${WAVE_ROWS})` }"
    @pointermove="onMove"
    @pointerleave="spot = null"
  >
    <rect
      v-for="pixel in WAVE_PIXELS"
      :key="`${pixel.x}-${pixel.y}`"
      :class="{ [`lit-${pixel.shade}`]: isNear(pixel) }"
      :x="pixel.x"
      :y="pixel.y"
      width=".976"
      height=".976"
    />
  </svg>
</template>

<script setup lang="ts">
import { WAVE_COLS, WAVE_PIXELS, WAVE_ROWS } from '~/shared/utils/pixels'

/** Rayon du halo, en cases. */
const REACH = 1.7

const wave = useTemplateRef<SVGSVGElement>('wave')
/** Case survolée, pour ne redessiner qu'en changeant de case. */
const spot = shallowRef<{ x: number; y: number } | null>(null)

function onMove(event: PointerEvent) {
  const box = wave.value?.getBoundingClientRect()
  if (!box) return
  const x = Math.floor(((event.clientX - box.left) / box.width) * WAVE_COLS)
  const y = Math.floor(((event.clientY - box.top) / box.height) * WAVE_ROWS)
  if (spot.value?.x !== x || spot.value?.y !== y) spot.value = { x, y }
}

function isNear(pixel: { x: number; y: number }) {
  return spot.value !== null && Math.hypot(pixel.x - spot.value.x, pixel.y - spot.value.y) <= REACH
}
</script>

<style scoped>
.wave {
  shape-rendering: crispEdges;
  /* Toute la surface réagit, creux compris : le halo précède la souris. */
  pointer-events: all;
}
.wave rect {
  fill: #0c0c0d;
  transition: fill 0.9s ease-out;
}
.dark .wave rect {
  fill: #fff;
}
.wave .lit-0,
.wave .lit-1,
.wave .lit-2,
.wave .lit-3 {
  transition-duration: 0.05s;
}
.wave .lit-0 {
  fill: #f1de02;
}
.wave .lit-1 {
  fill: #fff34d;
}
.wave .lit-2 {
  fill: #dcc900;
}
.wave .lit-3 {
  fill: #fff780;
}
</style>
