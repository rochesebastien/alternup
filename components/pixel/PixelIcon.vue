<template>
  <!-- Pictogramme en pixels (dessins dans shared/utils/pixels.ts). Décoratif : le
       texte voisin porte le sens. Les teintes viennent de `.pxi-*` (main.css), qui
       s'inversent en thème sombre et sous `.on-ink`. -->
  <svg
    aria-hidden="true"
    class="pxi"
    :viewBox="`0 0 ${icon.width} ${icon.height}`"
    :style="{ width: typeof size === 'number' ? `${size}px` : size }"
  >
    <path v-for="path in icon.paths" :key="path.tone" :class="`pxi-${path.tone}`" :d="path.d" />
  </svg>
</template>

<script setup lang="ts">
import { pixelIcon, type PixelIconName } from '~/shared/utils/pixels'

const props = withDefaults(
  defineProps<{
    name: PixelIconName
    /** Largeur : nombre de pixels, ou longueur CSS. La hauteur suit le dessin. */
    size?: number | string
  }>(),
  { size: 40 }
)

const icon = computed(() => pixelIcon(props.name))
</script>
