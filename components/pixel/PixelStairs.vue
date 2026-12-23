<template>
  <!-- Escalier de cases, un pictogramme sur certaines marches. La taille d'une case
       est la variable CSS `--u`, à poser sur le composant ou sur un parent. -->
  <div
    aria-hidden="true"
    class="relative"
    :style="{ width: `calc(var(--u) * ${steps.length})`, height: `calc(var(--u) * ${top})` }"
  >
    <svg data-stairs class="absolute inset-0 size-full" shape-rendering="crispEdges" :viewBox="`0 0 ${steps.length} ${top}`">
      <rect
        v-for="tile in tiles"
        :key="`${tile.x}-${tile.y}`"
        :x="tile.x"
        :y="tile.y"
        width="1"
        height="1"
        :fill="tile.fill"
      />
    </svg>
    <!-- Le centrage est porté par l'enveloppe : le pictogramme reste libre de ses
         transformations (chute de l'accueil, voir useHomeMotion). -->
    <span
      v-for="item in icons"
      :key="item.name"
      class="absolute -translate-x-1/2"
      :style="{
        left: `calc(var(--u) * ${item.step + 0.5})`,
        bottom: `calc(var(--u) * ${steps[item.step] ?? 0})`
      }"
    >
      <PixelIcon data-drop :name="item.name" :size="`calc(var(--u) * ${RATIO[item.name] ?? 0.6})`" />
    </span>
  </div>
</template>

<script setup lang="ts">
import type { PixelIconName } from '~/shared/utils/pixels'

const props = withDefaults(
  defineProps<{
    /** Hauteur de chaque marche, en cases, de gauche à droite. */
    steps: number[]
    colors?: string[]
    icons?: { name: PixelIconName; step: number }[]
  }>(),
  {
    colors: () => ['#FFF780', '#F9EA1A', '#F1DE02', '#DCC900'],
    icons: () => []
  }
)

// Largeur de chaque dessin rapportée à la marche, pour des pixels de même taille.
const RATIO: Partial<Record<PixelIconName, number>> = {
  cap: 0.7, case: 0.62, doc: 0.52, cal: 0.55, chat: 0.61, book: 0.59
}

const top = computed(() => Math.max(...props.steps))

const tiles = computed(() =>
  props.steps.flatMap((height, x) =>
    Array.from({ length: height }, (_, k) => ({
      x,
      y: top.value - height + k,
      fill: props.colors[(k + x) % props.colors.length]
    }))
  )
)
</script>
