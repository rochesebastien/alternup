<template>
  <!-- Barres horizontales : chaque ligne porte son libellé et sa valeur, rien à survoler. -->
  <dl class="grid gap-[18px]">
    <div v-for="item in data" :key="item.label">
      <div class="flex items-baseline justify-between gap-4 text-[15px]">
        <dt class="min-w-0 text-[var(--ui-text)]">{{ item.label }}</dt>
        <dd class="shrink-0 font-semibold text-[var(--ui-text)]">{{ format.format(item.value) }}</dd>
      </div>
      <div class="mt-2 h-2.5 bg-accented" aria-hidden="true">
        <div class="h-full rounded-r-[4px] bg-inverted" :style="{ width: `${(item.value / ceiling) * 100}%` }" />
      </div>
    </div>
  </dl>
</template>

<script setup lang="ts">
const props = defineProps<{
  data: { label: string; value: number }[]
  /** Valeur d'une barre pleine ; à défaut, la plus grande de la série. */
  max?: number
}>()

const format = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 })
const ceiling = computed(() => props.max ?? Math.max(1, ...props.data.map((d) => d.value)))
</script>
