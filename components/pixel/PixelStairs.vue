<template>
  <!-- Escalier de cases, un pictogramme sur certaines marches. La taille d'une case
       est la variable CSS `--u`, à poser sur le composant ou sur un parent. -->
  <div
    aria-hidden="true"
    class="relative"
    :style="{ width: `calc(var(--u) * ${steps.length})`, height: `calc(var(--u) * ${top})` }"
  >
    <svg :data-stairs="steps.join(' ')" class="absolute inset-0 size-full" shape-rendering="crispEdges" :viewBox="`0 0 ${steps.length} ${top}`">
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
         transformations (chute, voir lib/falling-icons.ts). -->
    <span
      v-for="item in icons"
      :key="item.name"
      class="icon absolute -translate-x-1/2"
      :style="{
        left: `calc(var(--u) * ${item.step + 0.5})`,
        bottom: `calc(var(--u) * ${steps[item.step] ?? 0})`
      }"
    >
      <PixelIcon :data-drop="item.name" :name="item.name" size="1em" />
    </span>
  </div>
</template>

<script setup lang="ts">
import type { FallingIconName } from '~/shared/utils/pixels'

const props = withDefaults(
  defineProps<{
    /** Hauteur de chaque marche, en cases, de gauche à droite. */
    steps: number[]
    colors?: string[]
    icons?: { name: FallingIconName; step: number }[]
  }>(),
  {
    colors: () => ['#FFF780', '#F9EA1A', '#F1DE02', '#DCC900'],
    icons: () => []
  }
)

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

<style scoped>
/* Taille ramenée à un multiple de 24, la grille du dessin, pour des pixels nets. */
.icon {
  font-size: calc(var(--u) * 0.8);
}
@supports (width: round(down, 50px, 24px)) {
  .icon {
    font-size: round(down, calc(var(--u) * 0.86), 24px);
  }
}
</style>
