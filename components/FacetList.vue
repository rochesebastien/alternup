<template>
  <!-- Filtre à choix unique d'une liste : une rangée par valeur, avec le nombre de
       résultats. Recliquer sur la valeur active l'enlève. -->
  <fieldset>
    <legend class="mb-1.5 text-[15px] font-medium">{{ label }}</legend>
    <button
      v-for="item in items"
      :key="item.value"
      type="button"
      :aria-pressed="model === item.value"
      class="group flex min-h-9 w-full items-center gap-2.5 text-left text-[15px] text-muted hover:text-foreground aria-pressed:font-medium aria-pressed:text-foreground"
      @click="model = model === item.value ? ('' as T) : item.value"
    >
      <span
        class="grid size-[18px] shrink-0 place-items-center rounded-[3px] border border-[var(--ui-border-accented)] group-aria-pressed:border-foreground group-aria-pressed:bg-foreground"
        aria-hidden="true"
      >
        <Icon name="i-pixel-check-solid" class="hidden size-3.5 text-background group-aria-pressed:block" />
      </span>
      <span class="min-w-0 flex-1">{{ item.label }}</span>
      <span class="text-muted tabular-nums">{{ item.count }}</span>
    </button>
  </fieldset>
</template>

<script setup lang="ts" generic="T extends string">
defineProps<{ label: string; items: Array<{ value: T; label: string; count: number }> }>()
const model = defineModel<T>({ required: true })
</script>
