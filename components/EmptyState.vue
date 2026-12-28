<template>
  <!-- Liste vide : un pictogramme, une phrase, et l'action qui la remplit (slot). -->
  <div class="app-x flex flex-wrap items-center gap-x-6 gap-y-4 border-t py-8">
    <PixelIcon :name="icon" :size="48" />
    <p class="min-w-0 flex-1 basis-60 text-[17px] text-pretty text-muted">{{ text }}</p>
    <slot />
  </div>
</template>

<script setup lang="ts">
import type { PixelIconName } from '~/shared/utils/pixels'

withDefaults(defineProps<{ text: string; icon?: PixelIconName }>(), { icon: 'notebook' })
</script>
