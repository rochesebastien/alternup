<template>
  <!-- Pictogramme de Pixel Icon Library, d'une seule encre (`--pxi`, main.css). Décoratif :
       le texte voisin porte le sens. Dessin sur 24 × 24 : une taille multiple de 24 garde
       des pixels nets. -->
  <Icon
    :name="`i-pixel-${name}-solid`"
    aria-hidden="true"
    class="pxi"
    :style="{ fontSize: typeof size === 'number' ? `${size}px` : size }"
  />
</template>

<script setup lang="ts">
import type { PixelIconName } from '~/shared/utils/pixels'

withDefaults(
  defineProps<{
    name: PixelIconName
    /** Côté : nombre de pixels, ou longueur CSS. */
    size?: number | string
  }>(),
  { size: 48 }
)
</script>
