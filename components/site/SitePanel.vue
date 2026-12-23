<template>
  <!-- Mosaïque de couleur qui porte un extrait de l'interface ou un pictogramme. -->
  <div
    class="relative flex items-center justify-center overflow-hidden p-5 lg:p-10"
    :class="tone === 'ink' ? 'on-ink' : 'on-paper'"
  >
    <PixelMosaic :seed="seed" :tone="tone" />
    <div class="relative flex w-full justify-center">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { MosaicTone } from '~/shared/utils/pixels'

withDefaults(defineProps<{ seed: number; tone?: MosaicTone }>(), { tone: 'yellow' })
</script>
