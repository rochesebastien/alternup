<script setup lang="ts">
import { formatDayLong } from '~/shared/utils/dates'

interface Props {
  title: string
  body: string
  author?: { firstName: string, lastName: string }
  createdAt: string
  pinned?: boolean
  unread?: boolean
  readInfo?: string
}

const props = defineProps<Props>()

const authorName = computed<string | null>(() =>
  props.author ? `${props.author.firstName} ${props.author.lastName}` : null
)
</script>

<template>
  <article class="app-x grid gap-x-8 gap-y-2 border-b py-6 lg:grid-cols-[180px_minmax(0,680px)]">
    <div class="text-[15px] text-muted">
      <p>{{ formatDayLong(createdAt) }}</p>
      <p v-if="authorName">{{ authorName }}</p>
      <p v-if="readInfo">{{ readInfo }}</p>
    </div>
    <div class="min-w-0">
      <h2 class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xl leading-tight font-medium">
        {{ title }}
        <Badge v-if="pinned" variant="secondary"><Icon name="i-pixel-thumbtack-solid" />Épinglée</Badge>
        <Badge v-if="unread" variant="brand">Nouveau</Badge>
      </h2>
      <p class="mt-2 text-base whitespace-pre-line text-muted">{{ body }}</p>
    </div>
  </article>
</template>
