<template>
  <!-- Dégradé en petites cases, en fond d'un bloc positionné, qu'il remplit. Un reflet
       répété sur chaque case leur donne un léger relief, comme des carreaux de verre. -->
  <svg
    aria-hidden="true"
    class="absolute inset-0 size-full"
    shape-rendering="crispEdges"
    :viewBox="`0 0 ${tiles.cols} ${tiles.rows}`"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient :id="`${id}-x`">
        <stop offset="0" stop-color="#fff" :stop-opacity="relief.light" />
        <stop offset=".45" stop-color="#fff" stop-opacity="0" />
        <stop offset=".55" stop-color="#000" stop-opacity="0" />
        <stop offset="1" stop-color="#000" :stop-opacity="relief.shadow" />
      </linearGradient>
      <linearGradient :id="`${id}-y`" x2="0" y2="1">
        <stop offset=".5" stop-color="#000" stop-opacity="0" />
        <stop offset="1" stop-color="#000" :stop-opacity="relief.shadow * 0.7" />
      </linearGradient>
      <pattern :id="id" width="1" height="1" patternUnits="userSpaceOnUse">
        <rect width="1" height="1" :fill="`url(#${id}-x)`" />
        <rect width="1" height="1" :fill="`url(#${id}-y)`" />
      </pattern>
    </defs>
    <path v-for="path in tiles.paths" :key="path.fill" :fill="path.fill" :d="path.d" />
    <rect width="100%" height="100%" :fill="`url(#${id})`" />
  </svg>
</template>

<script setup lang="ts">
import { mosaic, type MosaicTone } from '~/shared/utils/pixels'

const props = withDefaults(
  defineProps<{
    /** Graine du tirage : un dessin différent par valeur, toujours le même ensuite. */
    seed: number
    tone?: MosaicTone
    /** Proches des proportions du bloc : la grille est rognée pour le couvrir. */
    cols?: number
    rows?: number
  }>(),
  { tone: 'yellow', cols: undefined, rows: undefined }
)

const id = useId()
/** Le blanc ressort trop sur le noir ; le gris porte du texte, il reste discret. */
const relief = computed(() => ({
  light: props.tone === 'ink' ? 0.07 : 0.2,
  shadow: props.tone === 'grey' ? 0.04 : 0.09
}))
const tiles = computed(() => mosaic(props.seed, props.tone, { cols: props.cols, rows: props.rows }))
</script>
