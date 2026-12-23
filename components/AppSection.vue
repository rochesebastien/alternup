<template>
  <!-- Section d'une page connectée : ligne de titre, puis contenu bord à bord (rangées
       `.app-row`, ou bloc `.app-x` avec ses marges). -->
  <section class="border-b print:border-0">
    <div class="app-x flex min-h-[72px] flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4 print:min-h-0 print:px-0">
      <div class="min-w-0">
        <h2 class="text-[22px] leading-[1.15] font-medium text-[var(--ui-text)]">{{ title }}</h2>
        <p v-if="description" class="mt-1 text-[15px] text-muted">{{ description }}</p>
      </div>
      <slot name="aside">
        <NuxtLink
          v-if="more"
          :to="more.to"
          class="flex items-center gap-2.5 text-[15px] font-medium hover:underline hover:underline-offset-4 print:hidden"
        >
          {{ more.label }}
          <i class="px-ic px-ic--next text-xs" aria-hidden="true" />
        </NuxtLink>
        <span v-else-if="note" class="text-[15px] text-muted">{{ note }}</span>
      </slot>
    </div>
    <slot />
  </section>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{
  title: string
  description?: string
  note?: string
  more?: { label: string; to: RouteLocationRaw }
}>()
</script>
