<template>
  <!-- Sommaire d'une page longue ; la section lue est en noir, avec un chevron. -->
  <nav :aria-label="label" class="overflow-hidden rounded-lg border">
    <NuxtLink
      v-for="item in items"
      :key="item.id"
      :to="{ hash: `#${item.id}`, query: route.query }"
      :aria-current="item.id === active ? 'location' : undefined"
      class="flex min-h-[50px] items-center justify-between gap-3 border-t px-4 py-3 text-[15px] leading-[1.3] font-medium transition-colors first:border-t-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      :class="item.id === active ? 'text-default' : 'text-muted hover:text-default'"
    >
      {{ item.label }}
      <span v-if="item.id === active" class="px-ic px-ic--next text-[11px]" aria-hidden="true" />
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const props = defineProps<{ label: string; items: { id: string; label: string }[] }>()

const route = useRoute()
const active = useActiveSection(() => props.items.map((item) => item.id))
</script>
