<template>
  <!-- Entrées du menu du compte (à placer dans un <DropdownMenuContent>). -->
  <template v-for="(group, index) in items" :key="index">
    <DropdownMenuSeparator v-if="index" />
    <DropdownMenuItem
      v-for="item in group"
      :key="item.label"
      :as-child="Boolean(item.to)"
      :variant="item.destructive ? 'destructive' : 'default'"
      :class="item.class"
      @select="item.onSelect?.()"
    >
      <NuxtLink v-if="item.to" :to="item.to">
        <Icon :name="item.icon" />
        {{ item.label }}
      </NuxtLink>
      <template v-else>
        <Icon :name="item.icon" />
        {{ item.label }}
      </template>
    </DropdownMenuItem>
  </template>
</template>

<script setup lang="ts">
import type { AccountMenuItem } from '~/composables/useAccountMenu'

defineProps<{ items: AccountMenuItem[][] }>()
</script>
