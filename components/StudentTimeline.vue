<template>
  <EmptyState v-if="!items.length" :text="emptyText" icon="calender" />
  <ol v-else>
    <li v-for="item in shown" :key="item.id" class="app-row !items-start">
      <span class="app-tile" aria-hidden="true">
        <Icon :name="overviewEventMeta(item.type).icon" class="size-[18px]" />
      </span>
      <div class="min-w-0 flex-1">
        <p class="text-base font-medium">
          <NuxtLink v-if="item.link" :to="item.link" class="hover:underline hover:underline-offset-4">{{ item.title }}</NuxtLink>
          <template v-else>{{ item.title }}</template>
        </p>
        <p class="line-clamp-3 text-[15px] text-muted">{{ item.description || overviewEventMeta(item.type).label }}</p>
      </div>
      <time :datetime="item.date" class="shrink-0 pt-0.5 text-[15px] text-muted">{{ formatDay(item.date) }}</time>
    </li>
    <li><ShowMore :rest="rest" @show="showAll" /></li>
  </ol>
</template>

<script setup lang="ts">
import { formatDay } from '~/shared/utils/dates'
import { overviewEventMeta, type OverviewEvent } from '~/shared/utils/overview'

const props = withDefaults(defineProps<{ items: OverviewEvent[]; emptyText?: string }>(), {
  emptyText: 'Aucun événement pour le moment.'
})

const { shown, rest, showAll } = useShowMore(() => props.items, 12)
</script>
