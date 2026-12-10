<template>
  <!-- En-tête de page : titre en Stack Sans Headline, souligné par un trait de
       la grille. -->
  <div class="flex items-end justify-between gap-4 flex-wrap border-b border-[var(--ui-border)] pb-6">
    <div class="min-w-0">
      <h1 class="text-3xl sm:text-4xl font-medium tracking-[-0.035em] leading-[1.05] text-[var(--ui-text)]">{{ title }}</h1>
      <p v-if="subtitle" class="text-[15px] text-[var(--ui-text-muted)] mt-2">{{ subtitle }}</p>
    </div>
    <div v-if="$slots.actions" class="max-w-full shrink-0">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; subtitle?: string }>()
</script>
