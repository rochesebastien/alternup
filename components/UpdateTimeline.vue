<template>
  <EmptyState v-if="!items.length" :text="emptyText" icon="message-dots" />
  <ol v-else>
    <li v-for="item in items" :key="item.id" class="app-row !items-start">
      <UserAvatar :person="item.author" size="sm" />
      <div class="min-w-0 flex-1">
        <p class="text-base break-words whitespace-pre-line">{{ item.body }}</p>
        <p class="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] text-muted">
          <span>{{ [`${item.author.firstName} ${item.author.lastName}`, item.context].filter(Boolean).join(', ') }}</span>
          <Badge v-if="item.status">{{ projectStatusLabel(item.status as ProjectStatus) }}</Badge>
        </p>
      </div>
      <time :datetime="new Date(item.createdAt).toISOString()" class="shrink-0 pt-0.5 text-[15px] text-muted">
        {{ formatDay(item.createdAt) }}
      </time>
    </li>
  </ol>
</template>

<script setup lang="ts">
import { formatDay } from '~/shared/utils/dates'
import type { ProjectStatus } from '~/shared/utils/enums'
import { projectStatusLabel } from '~/shared/utils/projects'

interface TimelineItem {
  id: string
  body: string
  status?: string | null
  createdAt: string | Date
  author: { firstName: string; lastName: string; role?: string }
  context?: string
}

withDefaults(defineProps<{ items: TimelineItem[]; emptyText?: string }>(), {
  emptyText: 'Aucun retour pour le moment.'
})
</script>
