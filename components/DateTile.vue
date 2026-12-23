<template>
  <time :datetime="new Date(date).toISOString()" class="grid size-[52px] shrink-0 content-center border bg-muted text-center">
    <span class="font-display text-xl leading-none font-medium">{{ tile.day }}</span>
    <span class="mt-1 text-[13px] leading-none text-muted">{{ tile.month }}</span>
  </time>
</template>

<script setup lang="ts">
import { dayTile } from '~/shared/utils/dates'

const props = defineProps<{ date: string | Date }>()
const tile = computed(() => dayTile(props.date))
</script>
