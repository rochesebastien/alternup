<template>
  <!-- Quadrillage de couleur en fond d'un bloc positionné, qu'il remplit. -->
  <svg
    aria-hidden="true"
    class="absolute inset-0 size-full"
    :viewBox="`0 0 ${tiles.cols} ${tiles.rows}`"
    preserveAspectRatio="xMidYMid slice"
    :style="{ background: tiles.base }"
  >
    <path v-for="path in tiles.paths" :key="path.fill" :fill="path.fill" :d="path.d" />
    <path :d="tiles.grid" :stroke="tiles.line" stroke-width=".025" fill="none" />
  </svg>
</template>

<script setup lang="ts">
import { mosaic, type MosaicTone } from '~/shared/utils/pixels'

const props = withDefaults(
  defineProps<{
    /** Graine du tirage : un dessin différent par valeur, toujours le même ensuite. */
    seed: number
    tone?: MosaicTone
    cols?: number
    rows?: number
    density?: number
  }>(),
  { tone: 'yellow', cols: undefined, rows: undefined, density: undefined }
)

const tiles = computed(() =>
  mosaic(props.seed, props.tone, { cols: props.cols, rows: props.rows, density: props.density })
)
</script>
