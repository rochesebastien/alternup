<script setup lang="ts">
import { spacePrefixOf } from '~/shared/utils/auth-redirect'
import { formatDayLong, formatHourFr } from '~/shared/utils/dates'

/**
 * Fil d'une conversation : rendu identique pour le tuteur et l'apprenant,
 * partagé par les pages /tuteur/messages/[id] et /alternant/messages/[id].
 */

interface Person {
  id: string
  firstName: string
  lastName: string
}

interface ChatMessage {
  id: string
  authorId: string
  body: string
  createdAt: string
}

interface ConversationThread {
  conversation: { id: string, other: Person }
  messages: ChatMessage[]
}

const route = useRoute()
const { user } = useUserSession()
const space = computed<string>(() => spacePrefixOf(route.path) ?? '/alternant')

const { data, refresh } = await useFetch<ConversationThread>(
  () => `/api/conversations/${route.params.id}/messages`
)

const draft = ref<string>('')
const pending = ref<boolean>(false)

// Un séparateur de jour devant le premier message de chaque date.
const thread = computed(() => {
  let day = ''
  return (data.value?.messages ?? []).map((message) => {
    const label = formatDayLong(message.createdAt)
    const separator = label === day ? null : label
    day = label
    return { message, separator }
  })
})

function isMine(message: ChatMessage): boolean {
  return message.authorId === user.value?.id
}

async function send(): Promise<void> {
  if (!draft.value.trim() || pending.value) return
  pending.value = true
  try {
    await $fetch(`/api/conversations/${route.params.id}/messages`, {
      method: 'POST',
      body: { body: draft.value }
    })
    draft.value = ''
    await refresh()
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div>
    <PageHeader
      :title="data ? `${data.conversation.other.firstName} ${data.conversation.other.lastName}` : 'Conversation'"
      :parent="{ label: 'Messages', to: `${space}/messages` }"
    />

    <EmptyState v-if="data && !data.messages.length" class="border-t-0" text="Écrivez votre premier message." icon="message-dots" />
    <ol v-else class="app-x max-w-[900px] space-y-3 py-7">
      <li v-for="{ message, separator } in thread" :key="message.id" class="flex flex-col" :class="isMine(message) ? 'items-end' : 'items-start'">
        <p v-if="separator" class="self-stretch py-3 text-center text-sm text-muted">{{ separator }}</p>
        <p
          class="max-w-[80%] rounded-[10px] px-4 py-2.5 text-base break-words whitespace-pre-line"
          :class="isMine(message) ? 'bg-foreground text-background' : 'bg-muted'"
          v-text="message.body"
        />
        <span class="mt-1 text-sm text-muted">
          <span class="sr-only">{{ isMine(message) ? 'Vous' : data?.conversation.other.firstName }}, </span>{{ formatHourFr(message.createdAt) }}
        </span>
      </li>
    </ol>

    <form class="border-y bg-muted" @submit.prevent="send">
      <div class="app-x flex max-w-[900px] flex-wrap items-end gap-3 py-5">
        <Textarea v-model="draft" :rows="2" placeholder="Votre message…" aria-label="Votre message" class="min-w-0 flex-1 basis-64 bg-background" />
        <Button type="submit" size="xl" class="px-4 text-[15px]" :loading="pending" :disabled="!draft.trim()">
          <Icon name="i-pixel-plane-solid" />
          Envoyer
        </Button>
      </div>
    </form>
  </div>
</template>
